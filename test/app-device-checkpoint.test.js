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
const { normalize } = require("./contract-runner");
const variables = require("./variables.json");

const root = path.join(__dirname, "..");
const origin = "https://trusted.example";
const globalKeys = [
  "deviceIdentifier", "deviceModel", "deviceManufacturer", "platform",
  "platformVersion", "application", "applicationVersion", "applicationBuild",
];
const featureKeys = ["recordAltitude", "recordID"];
const expressions = [
  "ALTITUDE()", "APPLICATION()", "APPLICATIONBUILD()", "APPLICATIONVERSION()",
  "APPLICATIONINFO()", "APPLICATIONINFO(null)", "APPLICATIONINFO(' / ')",
  "DEVICEINFO()", "DEVICEINFO(null)", "DEVICEINFO(' / ')", "DEVICEMANUFACTURER()",
  "DEVICEMODEL()", "ISMOBILE()", "PLATFORM()", "PLATFORMINFO()",
  "PLATFORMINFO(null)", "PLATFORMINFO(' / ')", "PLATFORMVERSION()",
  "VERSIONINFO()", "VERSIONINFO(null)", "VERSIONINFO(' / ')",
];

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
    send(message) {
      scope.window.onMessage({
        isTrusted: true, source: parent, origin, data: JSON.stringify(message),
      });
      assert.strictEqual(replies.at(-1).name, message.name);
    },
  };
}

function observeContext(scope, contexts) {
  const proxy = attachProxy(scope);
  return contexts.map(({ globals, feature }) => {
    proxy.send({ name: "globals", globals: snapshot(globalKeys, globals) });
    proxy.send({
      name: "values", values: variables.values.form_values,
      featureVariables: snapshot(featureKeys, feature), customVariables: {},
    });
    proxy.send({ name: "prepare", form: variables.form });
    scope.$$runtime.expressions = expressions.map((expression, index) => ({
      key: String(index), dataName: `candidate${index}`, expression,
    }));
    return normalize(scope.$$evaluate());
  });
}

function observeFalsy(scope) {
  scope.RESETCONFIG();
  scope.CONFIGURE({
    application: false, applicationBuild: 0, applicationVersion: "",
    deviceManufacturer: 0, deviceModel: false, platform: false, platformVersion: 0,
    recordAltitude: "12.5",
  });
  return normalize([
    scope.APPLICATION(), scope.APPLICATIONBUILD(), scope.APPLICATIONVERSION(),
    scope.DEVICEMANUFACTURER(), scope.DEVICEMODEL(), scope.PLATFORM(),
    scope.PLATFORMVERSION(), scope.APPLICATIONINFO(null), scope.DEVICEINFO(null),
    scope.PLATFORMINFO(null), scope.VERSIONINFO(null), scope.ALTITUDE(), scope.ISMOBILE(),
  ]);
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".app-device-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.app-device-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });
    const entry = path.join(tmp, "entry.js");
    const runtimeRequire = (file) => `require(${JSON.stringify(path.join(root, file))})`;
    fs.writeFileSync(entry, `
      const functions = ${runtimeRequire("functions.coffee")};
      const applyFunctionOverrides = ${runtimeRequire("migration/apply-function-overrides.js")};
      const { appDeviceCheckpoint } = require("./migration/app-device-checkpoint");
      const legacy = { read: functions.CONFIG, configure: functions.CONFIGURE, reset: functions.RESETCONFIG };
      const candidate = appDeviceCheckpoint(legacy);
      applyFunctionOverrides(functions, candidate);
      Function("return this")().__candidate = candidate;
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, source);

    const candidate = loadScope(bundle);
    const legacy = loadScope(path.join(root, "dist", "legacy", "expressions.js"));
    assert.strictEqual(Object.keys(candidate.__candidate).length, 13);
    Object.keys(candidate.__candidate).forEach((name) => {
      assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
    });

    const contexts = [
      { globals: {}, feature: {} },
      {
        globals: {
          application: "Fulcrum", applicationVersion: "1.2", applicationBuild: "45",
          deviceManufacturer: "Apple", deviceModel: "iPhone", platform: "iOS", platformVersion: "18",
        },
        feature: { recordAltitude: "42.5", recordID: "A" },
      },
      {
        globals: { application: "Chrome", platform: "Web", platformVersion: "12" },
        feature: { recordAltitude: 0, recordID: "B" },
      },
      {
        globals: { application: "Fulcrum", deviceModel: "Pixel", platform: "Android" },
        feature: { recordAltitude: "not-a-number", recordID: "C" },
      },
      { globals: {}, feature: { recordID: "A" } },
    ];
    const expected = observeContext(legacy, contexts);
    const actual = observeContext(candidate, contexts);
    assert.deepStrictEqual(actual, expected, "candidate expression results match complete legacy");
    assert.strictEqual(actual[1][0].value, 42.5);
    assert.strictEqual(actual[1][12].value, true);
    assert.strictEqual(actual[2][0].value, 0);
    assert.strictEqual(actual[2][9].value, "");
    assert.strictEqual(actual[2][12].value, false);
    assert.strictEqual(actual[3][0].value, null);
    assert.strictEqual(actual[3][12].value, true);
    assert.strictEqual(actual[4][1].value, "");
    assert.strictEqual(actual[4][18].value, "");
    assert.deepStrictEqual(observeFalsy(candidate), observeFalsy(legacy), "falsy values and null separators");
    console.log(`App/device parity passed: ${contexts.length} sequential contexts and ${expressions.length} evaluated expressions per context.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
