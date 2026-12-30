"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { promisify } = require("util");
const browserify = require("browserify");
const CoffeeScript = require("coffee-script");
const { configureProxy } = require("../script/configure-sandbox-proxy");

const root = path.join(__dirname, "..");
const origin = "https://trusted.example";

function snapshot(keys, values) {
  return Object.fromEntries(keys.map((key) => [key, values[key] ?? null]));
}

function loadScope(bundle) {
  const scope = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(bundle, "utf8"), scope, { filename: bundle, timeout: 10000 });
  assert.ok(scope.$$runtime);
  return scope;
}

function attachProxy(scope) {
  const replies = [];
  const parent = { postMessage: (data) => replies.push(JSON.parse(data)) };
  scope.window = {
    parent,
    addEventListener(name, handler) {
      assert.strictEqual(name, "message");
      this.onMessage = handler;
    },
  };
  scope.require = (name) => {
    assert.strictEqual(name, "browser-request");
    return () => { throw new Error("Unexpected HTTP request"); };
  };
  const proxy = configureProxy(fs.readFileSync(path.join(root, "expressions-proxy.coffee"), "utf8"), origin);
  vm.runInContext(CoffeeScript.compile(proxy, { bare: true }), scope);
  return {
    // All messages posted by the last send, including host function requests.
    get replies() {
      return replies.slice();
    },
    send(message) {
      replies.length = 0;
      scope.window.onMessage({
        isTrusted: true, source: parent, origin, data: JSON.stringify(message),
      });
      assert.strictEqual(replies.at(-1)?.name, message.name);
      return replies.at(-1);
    },
  };
}

async function withContextCheckpoint(name, factory, compare) {
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", `.${name}-checkpoint-`));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, `tsconfig.${name}-checkpoint.json`),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });
    const entry = path.join(tmp, "entry.js");
    const runtimeRequire = (file) => `require(${JSON.stringify(path.join(root, file))})`;
    fs.writeFileSync(entry, `
      const functions = ${runtimeRequire("functions.coffee")};
      const applyFunctionOverrides = ${runtimeRequire("migration/apply-function-overrides.js")};
      const { ${factory} } = require("./migration/${name}-checkpoint");
      const legacy = {
        read: functions.CONFIG, configure: functions.CONFIGURE, reset: functions.RESETCONFIG,
        host: functions.HostFunctions,
      };
      const candidate = ${factory}(legacy);
      applyFunctionOverrides(functions, candidate);
      Function("return this")().__candidate = candidate;
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, source);

    const legacyBundle = path.join(root, "dist", "legacy", "expressions.js");
    await compare({
      candidate: loadScope(bundle),
      legacy: loadScope(legacyBundle),
      bundles: { candidate: bundle, legacy: legacyBundle },
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { attachProxy, loadScope, snapshot, withContextCheckpoint };
