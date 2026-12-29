"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form: baseForm, values } = require("./variables.json");

const fields = [
  ["DateField", "date"], ["TimeField", "time"], ["ChoiceField", "choice"],
  ["AddressField", "address"], ["RecordLinkField", "link"],
  ["SketchField", "sketch"], ["DynamicField", "dynamic"], ["PhotoField", "photo"],
].map(([type, name]) => ({ type, key: `test-${name}`, data_name: name, label: name }));
const cases = [
  ["name", 42], ["name", false], ["name", null], ["name", undefined],
  ["", "empty name"],
  ["date", "2024-02-29"], ["date", "invalid"], ["time", "12:04"],
  ["time", "99:00"], ["time", "ab:cd"], ["choice", ["a", 0, "b"]],
  ["choice", { choice_values: ["x", 3], other_values: ["ignored"] }],
  ["choice", ""], ["address", { locality: 42, suite: false }],
  ["address", { locality: -0 }],
  ["link", ["e6d3c20c-cc4c-44ff-b4b2-a0dc143872f0", "bad"]],
  ["sketch", ["e6d3c20c-cc4c-44ff-b4b2-a0dc143872f0", "bad"]],
  ["dynamic", [{ metadata: { id: "x" }, elements: [], values: {} }, { bad: true }]],
  ["photo", []], ["missing", { nested: true }], ["@status", undefined],
  ["@geometry", { type: "Point", coordinates: [1, 2] }],
  ["cost", 12], ["child_item_cost", 3],
];

function observe(scope) {
  const proxy = attachProxy(scope);
  const form = JSON.parse(JSON.stringify(baseForm));
  form.elements.push(...fields);
  form.elements.push({ type: "TextField", key: "empty-name", data_name: "", label: "Empty" });
  form.script = "ON('load-record', function() { SETVALUE('name', 7); SETVALUE('@status', 'open'); });";
  proxy.send({ name: "prepare", form });
  proxy.send({ name: "values", values: values.form_values, customVariables: {} });
  scope.$$runtime.setupValues();
  scope.$$runtime.isCalculation = false;
  const results = [];
  const beforeValues = normalize(scope.$$runtime.values);
  for (const repeatable of [null, "1337", "1347", "1492", "missing", "97ab"]) {
    scope.$$runtime.repeatable = repeatable;
    for (const [name, value] of cases) {
      scope.$$runtime.results = [];
      const input = structuredClone(value);
      let error, returned;
      try { returned = scope.SETVALUE(name, input); } catch (e) { error = String(e); }
      results.push(normalize({ error, returned, effects: scope.$$runtime.results, value: input }));
    }
  }
  assert.deepStrictEqual(normalize(scope.$$runtime.values), beforeValues, "writes do not mutate record values");
  scope.$$runtime.repeatable = null;
  results.push(normalize(proxy.send({ name: "triggerDataEvent", event: { name: "load-record" } }).results));
  return results;
}

withContextCheckpoint("record-write", "recordWriteCheckpoint", ({ candidate, legacy }) => {
  assert.deepStrictEqual(Object.keys(candidate.__candidate), ["SETVALUE"]);
  const expected = observe(legacy);
  const actual = observe(candidate);
  assert.deepStrictEqual(actual, expected, "typed writes and event effects match complete legacy");
  assert.deepStrictEqual(expected.at(-1), [
    { type: "set-value", key: "97ab", value: "\"7\"" },
    { type: "set-value", key: "@status", value: "\"open\"" },
  ]);
  console.log(`Record write parity passed: ${expected.length} comparisons.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
