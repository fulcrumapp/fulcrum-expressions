"use strict";

const assert = require("assert");
const { withContextCheckpoint } = require("./context-checkpoint-runtime");
const { assertCandidateInstalled, openSession } = require("./host-checkpoint-support");

const helpers = `
  var attempt = function(label, work) {
    try {
      var value = work();
      ALERT(label, value === undefined ? 'undefined' : JSON.stringify(value));
    } catch (error) { ALERT(label, error.message); }
  };
`;

function script(body) {
  return `${helpers} ON('load-record', function() { var store = STORAGE(); ${body} });`;
}

const operations = script(`
  attempt('identity', function() { return [store === STORAGE(), store === STORAGE('other')]; });
  attempt('shape', function() { return [Object.keys(store), JSON.stringify(store), 'length' in store]; });
  attempt('length', function() { return store.length; });
  [undefined, null, 0, 1, '1', 'x'].forEach(function(index) {
    attempt('key ' + index, function() { return store.key(index); });
  });
  [undefined, null, '', 0, false, 'name', { a: 1 }].forEach(function(key) {
    attempt('set ' + key, function() { return store.setItem(key, 'value'); });
    attempt('get ' + key, function() { return store.getItem(key); });
    attempt('remove ' + key, function() { return store.removeItem(key); });
  });
  [undefined, null, '', 0, false, { a: 1 }, [1, 2]].forEach(function(value) {
    attempt('value ' + JSON.stringify(value), function() { return store.setItem('k', value); });
  });
  attempt('detached', function() { var get = store.getItem; return get('k', 'extra'); });
  attempt('clear', function() { return STORAGE('other').clear(); });
  store.custom = 'kept';
  attempt('property', function() { return STORAGE().custom; });
`);

// A scripted native backing store that records every hook call.
function installStorageHooks(scope, calls, { failWrites = false, items = new Map() } = {}) {
  const hooks = {
    Length: () => items.size,
    Key: (index) => [...items.keys()][index] ?? null,
    GetItem: (key) => items.get(key) ?? null,
    SetItem: (key, value) => {
      if (failWrites) throw new Error("quota exceeded");
      items.set(key, value);
    },
    RemoveItem: (key) => { items.delete(key); },
    Clear: () => { items.clear(); },
  };
  Object.entries(hooks).forEach(([name, hook]) => {
    scope.$$runtime[`$$storage${name}`] = (namespace, ...args) => {
      calls.push([name, namespace, ...args.map((arg) => (Number.isNaN(arg) ? "NaN" : arg))]);
      return hook(...args);
    };
  });
}

function observeNative(scope, options) {
  const calls = [];
  const session = openSession(scope, operations);
  installStorageHooks(scope, calls, options);
  session.trigger();
  return { log: session.log, calls };
}

// A fresh editor session over the same host store.
function observeReopen(load) {
  const calls = [];
  const items = new Map();
  const visit = (body) => {
    const scope = load();
    const session = openSession(scope, script(body));
    installStorageHooks(scope, calls, { items });
    session.trigger();
    return session.log;
  };
  const first = visit("store.setItem('saved', 7);");
  const second = visit("attempt('reopened', function() { return [store.getItem('saved'), store.length]; });");
  return { first, second, calls };
}

function observeMissingHooks(scope) {
  const session = openSession(scope, operations);
  session.trigger();
  return session.log;
}

function observeBrowser(scope) {
  const calls = [];
  const browser = {
    length: 2,
    key: (index) => `browser-key-${index}`,
    getItem: (key) => `browser-${key}`,
    setItem: (key, value) => { calls.push(["set", key, value]); },
    removeItem: (key) => { calls.push(["remove", key]); },
    clear: () => { calls.push(["clear"]); },
  };
  const session = openSession(scope, `${script(`
    attempt('browser', function() { return [store === localStorage, store.length, store.key(0), store.getItem(0)]; });
    store.setItem('k', 1); store.removeItem(''); store.clear();
  `)}
    ON('save-record', function() { attempt('fallback', function() { return STORAGE().getItem('k'); }); });
  `);
  installStorageHooks(scope, calls);
  scope.localStorage = browser;
  session.trigger();
  scope.localStorage = null;
  session.trigger("save-record");
  return { log: session.log, calls };
}

function observeCalculation(scope) {
  const session = openSession(scope, "");
  session.send({ name: "expressions", expressions: [{ key: "k", dataName: "k", expression: "STORAGE()" }] });
  session.send({ name: "evaluate" });
  return session.log;
}

async function main() {
  await withContextCheckpoint("host-storage", "hostStorageCheckpoint", ({ candidate, load }) => {
    assertCandidateInstalled(candidate, ["STORAGE"]);
    const observed = {};
    for (const [label, observe] of Object.entries({
      native: observeNative,
      failing: (scope) => observeNative(scope, { failWrites: true }),
      reopen: observeReopen,
      missing: observeMissingHooks,
      browser: observeBrowser,
      calculation: observeCalculation,
    })) {
      observed[label] = label === "reopen" ? observe(load.legacy) : observe(load.legacy());
      assert.deepStrictEqual(label === "reopen" ? observe(load.candidate) : observe(load.candidate()),
        observed[label], `${label} matches legacy`);
    }

    const { calls } = observed.native;
    assert.ok(calls.every(([, namespace]) => namespace === "default"), "scope argument is ignored");
    assert.ok(calls.some(([name, , key]) => name === "Key" && key === 0), "index zero reaches the host");
    assert.ok(calls.some(([name, , key]) => name === "GetItem" && key === ""), "empty key reaches the host");
    assert.ok(JSON.stringify(observed.failing.log).includes("quota exceeded"));
    assert.deepStrictEqual(observed.reopen.second.at(-1).results,
      [{ type: "message", title: "reopened", message: "[\"7\",1]" }], "value persists in the host store");
    assert.ok(observed.browser.calls.every(([name]) => ["set", "remove", "clear", "GetItem"].includes(name)));
    assert.ok(observed.browser.calls.some(([name]) => name === "GetItem"), "native fallback without localStorage");
    assert.ok(JSON.stringify(observed.browser.log).includes("browser-key-0"));
    assert.ok(JSON.stringify(observed.calculation).includes("STORAGE cannot be used in a calculation"));
    console.log("Host storage parity passed: native hooks, failures, missing hooks, browser selection and calculation.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
