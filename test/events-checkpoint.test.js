"use strict";

const assert = require("assert");
const path = require("path");
const vm = require("vm");
const { attachProxy, loadScope, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const field = (type, name) => ({ type, key: `k_${name}`, data_name: name, label: name });
const elements = [
  field("TextField", "title"),
  field("TextField", "other"),
  field("HyperlinkField", "link"),
  field("ButtonField", "button"),
  field("PhotoField", "photos"),
  field("VideoField", "videos"),
  field("AudioField", "audios"),
  { ...field("Repeatable", "items"), elements: [field("TextField", "item_name")] },
];

function run(scope, source) {
  return vm.runInContext(source, scope);
}

function attempt(action) {
  try {
    return { value: action() };
  } catch (error) {
    return { error: error.message };
  }
}

function start(scope, script = "") {
  const proxy = attachProxy(scope);
  proxy.send({ name: "prepare", form: { elements, script } });
  proxy.send({ name: "values", values: {}, customVariables: {} });
  return proxy;
}

function dispatch(proxy, name, target = null, value = null) {
  return attempt(() => proxy.send({ name: "triggerDataEvent", event: { name, field: target, value } }).results);
}

function registry(scope) {
  const events = scope.$$runtime.events;
  return Object.fromEntries(Object.keys(events).sort().map((event) => {
    const hooks = events[event];
    return [event, Object.keys(hooks).sort().map((param) => [param, hooks[param].map((hook) => hook.label || "?")])];
  }));
}

function registrations(scope) {
  start(scope);
  scope.$$runtime.events = {};
  scope.$$runtime.isCalculation = false;
  run(scope, "var a = function () {}; a.label = 'a'; var b = function () {}; b.label = 'b';");

  const targets = [null, undefined, "", "title", "missing", "link", "button", "photos", "videos", "audios",
    "items", "item_name", "@status", "@project", "@geometry", "@assignment", 7, {}];
  const events = ["load-record", "validate-record", "save-record", "change", "click", "load-repeatable",
    "new-repeatable", "edit-repeatable", "save-repeatable", "validate-repeatable", "change-geometry",
    "add-photo", "remove-photo", "add-video", "remove-video", "add-audio", "remove-audio",
    "extension-message", "unknown-event"];
  const observations = [];
  const call = (name, args) => {
    scope.args = args;
    observations.push([name, args.map((arg) => (typeof arg === "function" ? arg.label : arg)),
      attempt(() => run(scope, `${name}.apply(null, args)`))]);
  };
  for (const event of events) {
    call("ON", [event, scope.a]);
    for (const target of targets) call("ON", [event, target, scope.a]);
  }
  for (const args of [[], ["load-record"], [1, scope.a], [null, scope.a], ["load-record", 1],
    ["load-record", "title", 2], ["load-record", "title", scope.a, "extra"], [scope.a, scope.b]]) {
    call("ON", args);
  }

  scope.$$runtime.events = {};
  const seed = () => {
    for (const args of [["change", "title", scope.a], ["change", "title", scope.b], ["change", "title", scope.a],
      ["change", "other", scope.a], ["load-record", scope.a], ["load-record", scope.a]]) call("ON", args);
  };
  for (const args of [
    [], ["change"], [1, "title"], ["change", 1], ["change", null], ["change", "title", 3],
    ["load-record", scope.a], ["load-record", null, scope.a], ["load-record", "title", scope.a, "extra"],
    ["change", "title", scope.a], ["change", "title", function () {}], ["change", "title", null],
    ["change", "title", undefined], ["change", "title"], ["change", "never"], ["never", "title", scope.a],
  ]) {
    scope.$$runtime.events = {};
    seed();
    call("OFF", args);
    observations.push(registry(scope));
  }
  return normalize(observations);
}

const dispatchScript = `
var log = function (label) { return function () { SETVALUE('title', label); }; };
var first = log('first');
var removed = log('removed');
var late = log('late');
ON('load-record', function () {
  SETVALUE('title', 'mutator');
  ON('load-record', 'title', log('other-target'));
  ON('load-record', late);
});
ON('load-record', first);
ON('load-record', first);
ON('change', 'title', function () {
  SETVALUE('title', 'remove');
  OFF('change', 'title', removed);
});
ON('change', 'title', removed);
ON('change', 'title', removed);
ON('change', 'title', first);
ON('change', 'other', function () { SETVALUE('other', 'other'); });
ON('save-record', first);
ON('save-record', function () { throw new Error('boom'); });
ON('save-record', late);
ON('new-repeatable', 'items', function () { SETVALUE('item_name', 'new'); });
ON('edit-repeatable', 'items', function () { SETVALUE('item_name', 'edit'); });
ON('validate-record', function () { INVALID('nope'); });
ON('unload-record', function () { OPENEXTENSION({ url: 'https://example.com', onMessage: function (message) { SETVALUE('title', message.data.text); } }); });
SETVALUE('title', 'initial');
`;

function dispatches(scope) {
  const proxy = start(scope, dispatchScript);
  const observations = [
    dispatch(proxy, "load-record"),
    dispatch(proxy, "load-record"),
    dispatch(proxy, "change", "title"),
    dispatch(proxy, "change", "title"),
    dispatch(proxy, "change", "other"),
    dispatch(proxy, "save-record"),
    dispatch(proxy, "validate-record"),
    dispatch(proxy, "new-repeatable", "items"),
    dispatch(proxy, "edit-repeatable", "items"),
    dispatch(proxy, "edit-repeatable", "unknown"),
  ];
  const opened = dispatch(proxy, "unload-record");
  const { id } = JSON.parse(opened.value[0].value);
  observations.push(opened);
  const extensionMessage = (text, close) => attempt(() => proxy.send({
    name: "triggerDataEvent", event: { name: "extension-message", id, data: { text }, close },
  }).results);
  observations.push(extensionMessage("reply", false), extensionMessage("last", true), extensionMessage("closed", false));
  assert.strictEqual(observations.at(-3).value[0].value, JSON.stringify("reply"));
  assert.deepStrictEqual(observations.at(-1).value, []);

  // Re-preparing and re-dispatching must not add registrations beyond legacy.
  proxy.send({ name: "prepare", form: { elements, script: dispatchScript } });
  observations.push(dispatch(proxy, "change", "title"), registry(scope));

  proxy.send({ name: "expressions", expressions: [
    { key: "on", dataName: "on_calc", expression: "ON('load-record', function () {})" },
    { key: "off", dataName: "off_calc", expression: "OFF('change', 'title')" },
  ] });
  observations.push(proxy.send({ name: "evaluate" }).results, registry(scope));
  return normalize(observations);
}

// Legacy leaves `name` unassigned for unexpected argument counts, and its target
// checks only fail on a missing value, never on a wrong field type.
const NAME_ERROR = "name must be a string";
const argumentCases = [
  ["OFF('load-record')", NAME_ERROR],
  ["OFF('load-record', 'title', kept, 'extra')", NAME_ERROR],
  ["ON('load-record', 'title', kept, 'extra')", NAME_ERROR],
  ["ON('change', 'missing', kept)",
    "Invalid usage of ON(): \"missing\" is not a valid field for the \"change\" event"],
];
const uncheckedTargets = ["click", "load-repeatable", "new-repeatable", "edit-repeatable", "save-repeatable",
  "validate-repeatable", "change-geometry", "add-photo", "remove-photo", "add-video", "remove-video",
  "add-audio", "remove-audio"];
for (const event of uncheckedTargets) {
  for (const target of ["title", "missing"]) argumentCases.push([`ON('${event}', '${target}', kept)`, "accepted"]);
}

const argumentScript = `
var kept = function () { SETVALUE('title', 'kept'); };
var report = function (action) {
  try { action(); SETVALUE('title', 'accepted'); } catch (error) { SETVALUE('title', error.message); }
};
ON('load-record', function () {
${argumentCases.map(([source]) => `report(function () { ${source}; });`).join("\n")}
});
ON('load-record', kept);
`;

function argumentChecks(scope) {
  // The runtime initializes only once, so register directly and run the calls inside a proxy dispatch.
  const proxy = attachProxy(scope);
  scope.$$runtime.events = {};
  scope.$$runtime.isCalculation = false;
  run(scope, argumentScript);
  const values = (observation) => observation.value.map(({ value }) => JSON.parse(value));
  return normalize({
    // Call outcomes, followed by the handler that the rejected calls must leave registered.
    load: values(dispatch(proxy, "load-record")),
    handlers: uncheckedTargets.map((event) => values(dispatch(proxy, event, "title"))),
    registry: registry(scope),
  });
}

withContextCheckpoint("events", "eventsCheckpoint", ({ candidate, legacy }) => {
  for (const name of ["ON", "OFF"]) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name]);
  }
  const hybrid = loadScope(path.join(__dirname, "..", "dist", "hybrid", "expressions.js"));
  for (const name of ["ON", "OFF"]) {
    assert.strictEqual(String(hybrid.$$runtime.functions[name]), String(legacy.$$runtime.functions[name]),
      `${name} stays on legacy in the hybrid release`);
  }
  const expected = registrations(legacy);
  assert.deepStrictEqual(registrations(candidate), expected, "registration and removal match legacy");
  const expectedDispatch = dispatches(legacy);
  // Guard against a vacuous comparison: handlers ran and the throwing handler surfaced.
  assert.deepStrictEqual(expectedDispatch[0].value.map(({ value }) => JSON.parse(value)),
    ["initial", "mutator", "first", "first"]);
  assert.strictEqual(expectedDispatch[5].error, "boom");
  assert.deepStrictEqual(dispatches(candidate), expectedDispatch, "dispatch matches legacy");
  const expectedArguments = argumentChecks(legacy);
  assert.deepStrictEqual(expectedArguments.load, [...argumentCases.map(([, outcome]) => outcome), "kept"]);
  assert.deepStrictEqual(expectedArguments.handlers, uncheckedTargets.map(() => ["kept"]));
  assert.deepStrictEqual(argumentChecks(candidate), expectedArguments, "argument errors and registration match legacy");

  console.log(`Event parity passed: ${expected.length} registration, ${expectedDispatch.length} dispatch `
    + `and ${argumentCases.length} argument observations.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
