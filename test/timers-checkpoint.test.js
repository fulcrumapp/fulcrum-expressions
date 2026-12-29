"use strict";

const assert = require("assert");
const path = require("path");
const { attachProxy, loadScope, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const names = ["SETTIMEOUT", "CLEARTIMEOUT", "SETINTERVAL", "CLEARINTERVAL"];
const field = (type, name) => ({ type, key: `k_${name}`, data_name: name, label: name });
const elements = [
  field("TextField", "title"),
  { ...field("Repeatable", "items"), elements: [field("TextField", "item_name")] },
];

// A scripted host: it records requests and completes them only when told to.
function session(scope, script, { timers = true } = {}) {
  const proxy = attachProxy(scope);
  const log = [];
  const send = (message) => {
    let outcome;
    try {
      outcome = { results: proxy.send(message).results };
    } catch (error) {
      outcome = { error: error.message };
    }
    const requests = proxy.replies
      .filter((reply) => reply.name === "hostFunction")
      .map(({ functionName, argumentList }) => [functionName, argumentList]);
    log.push({ message: message.name, ...outcome, requests });
    return { ...outcome, requests };
  };
  const load = () => {
    send({ name: "prepare", form: { elements, script } });
    if (!timers) delete scope.$$runtime.$$setTimeout;
    send({ name: "values", values: {}, customVariables: {} });
  };
  load();
  return {
    log,
    load,
    send,
    fire: (name, value = null) => send({ name: "triggerDataEvent", event: { name, value } }),
    complete: (callbackID, callbackArguments = []) =>
      send({ name: "finishAsyncCallback", callbackID, callbackArguments }),
  };
}

const script = `
var counts = {};
var note = function (label) { SETVALUE('title', label); };
var tick = function (label) {
  return function () { counts[label] = (counts[label] || 0) + 1; note(label + ':' + counts[label]); };
};
var ids = {};
var report = function (value) { note(JSON.stringify(value === undefined ? 'undefined' : value)); };
report(SETTIMEOUT(tick('initial'), 5));
ON('start', function () {
  ids.a = SETTIMEOUT(tick('a'), 10);
  ids.b = SETTIMEOUT(tick('b'), 20);
  ids.i = SETINTERVAL(tick('i'), 30);
  ids.s = SETINTERVAL(function () { tick('self')(); if (counts.self === 2) { report(CLEARINTERVAL(ids.s)); } }, 40);
  report([ids.a, ids.b, ids.i, ids.s]);
});
ON('clear', function () {
  report(CLEARTIMEOUT(ids.a));
  report(CLEARTIMEOUT(ids.a));
  report(CLEARTIMEOUT(999));
  report(CLEARINTERVAL(ids.i));
  report(CLEARINTERVAL(ids.i));
  report(CLEARINTERVAL(999));
});
ON('cross-clear', function (event) {
  report(CLEARINTERVAL(ids.b));
  report(CLEARTIMEOUT(ids.i));
});
ON('entry', function () {
  SETTIMEOUT(function () { SETVALUE('item_name', 'later:' + VALUE('item_name')); }, 1);
});
ON('rag', function () {
  GETDOCCONTEXT(null, function (error) { note('rag:' + error.code); });
  ids.after = SETTIMEOUT(tick('after'), 2);
  report(ids.after);
});
ON('cancel-first', function () { report(CLEARTIMEOUT(ids.after - 1)); });
ON('inference', function () {
  INFERENCE({ model: 'model', form_id: 'form', photo_id: 'photo', config: { size: 224 } }, function (error, result) {
    note('inference:' + (error ? error.message : JSON.stringify(result)));
  });
});
ON('recognize', function () {
  RECOGNIZETEXT({ photo_id: 'photo' }, function (error, result) { note('text:' + result); });
});
`;

const callbackID = (request) => request[1][1];

function scenario(scope, steps, options) {
  const host = session(scope, options?.script ?? script, options);
  steps(host, scope);
  return normalize(host.log);
}

const scenarios = {
  // Runs first so ID sequences are observed from a fresh runtime.
  firing(host) {
    const [initial, a, b, i, s] = host.fire("start").requests;
    for (const request of [b, initial, a]) host.complete(callbackID(request));
    let interval = i;
    let self = s;
    for (let round = 0; round < 3; round += 1) {
      interval = host.complete(callbackID(interval)).requests[0];
      self = self && host.complete(callbackID(self)).requests[0];
    }
    host.complete(callbackID(a));
    host.fire("clear");
    host.complete(callbackID(interval));
  },
  cancelBeforeCompletion(host) {
    const [, a, b, i] = host.fire("start").requests;
    host.fire("clear");
    for (const request of [a, i, b]) host.complete(callbackID(request));
  },
  crossType(host) {
    const requests = host.fire("start").requests;
    host.fire("cross-clear");
    for (const request of requests) host.complete(callbackID(request));
  },
  repeatableScope(host) {
    const [initial] = host.fire("noop").requests;
    const enter = (value) => host.send({
      name: "values", values: { k_item_name: value }, customVariables: {},
      featureVariables: { repeatable: "k_items" },
    });
    enter("first entry");
    const [first] = host.fire("entry").requests;
    const [second] = host.fire("entry").requests;
    // A completion runs in whatever scope is current, not the one that scheduled it.
    enter("sibling entry");
    host.fire("noop");
    host.complete(callbackID(first));
    host.send({ name: "values", values: {}, customVariables: {}, featureVariables: { repeatable: null } });
    host.fire("cross-clear");
    host.complete(callbackID(second));
    host.complete(callbackID(initial));
  },
  sharedRegistry(host) {
    const [, rag, after] = host.fire("rag").requests;
    host.complete(callbackID(rag));
    host.complete(callbackID(after));
  },
  internalTimerCancelled(host) {
    const [, rag] = host.fire("rag").requests;
    host.fire("cancel-first");
    host.complete(callbackID(rag));
  },
  inferenceAndRecognitionDelays(host) {
    const [, delay] = host.fire("inference").requests;
    const [inference] = host.complete(callbackID(delay)).requests;
    host.complete(inference[1][1], [null, { outputs: {} }]);
    const [textDelay] = host.fire("recognize").requests;
    const [recognize] = host.complete(callbackID(textDelay)).requests;
    host.complete(recognize[1][1], [null, "found"]);
  },
  staleAndReopen(host) {
    const [initial, a, , i] = host.fire("start").requests;
    host.complete(999);
    // Reopening on the same runtime keeps pending timers, in legacy as here.
    host.load();
    host.complete(callbackID(a));
    host.complete(callbackID(i));
    host.complete(callbackID(initial));
    host.fire("start");
  },
  calculationRestriction(host) {
    host.send({
      name: "expressions",
      expressions: names.map((name) => ({ key: name, dataName: name, expression: `${name}(1, 1)` })),
    });
    host.send({ name: "evaluate" });
  },
};

function observe(bundle) {
  const observations = {};
  for (const [name, steps] of Object.entries(scenarios)) {
    observations[name] = scenario(loadScope(bundle()), steps);
  }
  observations.withoutHostTimers = scenario(loadScope(bundle()), (host) => {
    host.fire("start");
    host.fire("clear");
  }, { timers: false });
  return observations;
}

const written = (entry) => (Array.isArray(entry.results) ? entry.results : [])
  .filter(({ type }) => type === "set-value")
  .map(({ value }) => JSON.parse(value));
const values = (log) => log.flatMap(written);

withContextCheckpoint("timers", "timersCheckpoint", ({ candidate, legacy, bundles }) => {
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name]);
  }
  const hybrid = loadScope(path.join(__dirname, "..", "dist", "hybrid", "expressions.js"));
  for (const name of names) {
    assert.strictEqual(String(hybrid.$$runtime.functions[name]), String(legacy.$$runtime.functions[name]),
      `${name} stays on legacy in the hybrid release`);
  }

  const expected = observe(() => bundles.legacy);
  const actual = observe(() => bundles.candidate);
  for (const name of Object.keys(expected)) {
    assert.deepStrictEqual(actual[name], expected[name], `${name} matches legacy`);
  }

  // Guard against a vacuous comparison.
  const firing = values(expected.firing);
  for (const label of ["a:1", "b:1", "initial:1", "i:3", "self:2"]) assert.ok(firing.includes(label), label);
  assert.ok(!firing.includes("self:3") && !firing.includes("i:4"));
  assert.ok(!values(expected.cancelBeforeCompletion).some((value) => value === "a:1" || value === "i:1"));
  assert.ok(values(expected.repeatableScope).includes("later:sibling entry"));
  assert.ok(expected.repeatableScope.some(({ error }) => /item_name/.test(error)));  assert.ok(values(expected.sharedRegistry).includes("rag:rag_invalid_options"));
  assert.ok(!values(expected.internalTimerCancelled).includes("rag:rag_invalid_options"));
  assert.ok(values(expected.inferenceAndRecognitionDelays).includes("text:found"));
  assert.ok(expected.staleAndReopen.some(({ error }) => error));
  assert.ok(expected.withoutHostTimers.every(({ requests }) => requests.length === 0));
  console.log(`Timer parity passed: ${Object.keys(expected).length} scripted host scenarios.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
