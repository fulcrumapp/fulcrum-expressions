"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form: baseForm, values } = require("./variables.json");

const cases = [];
for (const name of ["SETASSIGNMENT", "SETPROJECT", "SETSTATUS"]) {
  for (const args of [[], [null], [undefined], [""], ["test"], [42], [false], [{}], [[]]]) {
    cases.push([name, args]);
  }
}
for (const args of [
  [], [null, 1], [1, null], [undefined, 1], [1, undefined],
  [0, 0], ["27.5", "-82.5"], ["bad", "1"], [91, 181], [false, true],
]) { cases.push(["SETLOCATION", args]); }
for (const geometry of [
  undefined, null, {}, { type: "Point", coordinates: [] },
  { type: "Point", coordinates: [0, 0] },
  { type: "LineString", coordinates: [[1, 2], [3, 4]] },
  { type: "Polygon", coordinates: [[[1, 2], [3, 4]]] },
  { type: "MultiPoint", coordinates: [[1, 2]] },
  { type: "MultiLineString", coordinates: [[[1, 2]]] },
  { type: "MultiPolygon", coordinates: [[[[1, 2]]]] },
  { type: "GeometryCollection", geometries: [] }, "invalid",
]) { cases.push(["SETGEOMETRY", [geometry]]); }

function observe(scope) {
  const proxy = attachProxy(scope);
  const form = JSON.parse(JSON.stringify(baseForm));
  form.script = "ON('load-record', function() { SETSTATUS('open'); SETLOCATION(1, 2); SETPROJECT(null); SETASSIGNMENT('user'); SETGEOMETRY({type:'Point',coordinates:[3,4]}); });";
  proxy.send({ name: "prepare", form });
  proxy.send({ name: "values", values: values.form_values, customVariables: {} });
  scope.$$runtime.setupValues();
  scope.$$runtime.isCalculation = false;
  const before = normalize(scope.$$runtime.values);
  const results = cases.map(([name, args]) => {
    scope.$$runtime.results = [];
    const input = structuredClone(args);
    let error, returned;
    try { returned = scope[name](...input); } catch (e) { error = String(e); }
    return normalize({ error, returned, effects: scope.$$runtime.results, input });
  });
  assert.deepStrictEqual(normalize(scope.$$runtime.values), before, "setters do not mutate record values");
  results.push(normalize(proxy.send({ name: "triggerDataEvent", event: { name: "load-record" } }).results));
  proxy.send({ name: "expressions", expressions: [
    { key: "calc-assignment", dataName: "calc_assignment", expression: "SETASSIGNMENT('user')" },
    { key: "calc-status", dataName: "calc_status", expression: "SETSTATUS('open')" },
  ] });
  results.push(normalize(proxy.send({ name: "evaluate" }).results));
  return results;
}

withContextCheckpoint("record-setters", "recordSettersCheckpoint", ({ candidate, legacy }) => {
  const expected = observe(legacy);
  assert.deepStrictEqual(observe(candidate), expected, "record setters match legacy effects and errors");
  assert.deepStrictEqual(expected.at(-2), [
    { type: "set-value", key: "@status", value: "\"open\"" },
    { type: "set-value", key: "@geometry", value: "{\"type\":\"Point\",\"coordinates\":[2,1]}" },
    { type: "set-value", key: "@project", value: "null" },
    { type: "set-value", key: "@assignment", value: "\"user\"" },
    { type: "set-value", key: "@geometry", value: "{\"type\":\"Point\",\"coordinates\":[3,4]}" },
  ]);
  assert.match(expected.at(-1)[0].error, /SETVALUE cannot be used in a calculation/);
  assert.match(expected.at(-1)[1].error, /SETSTATUS cannot be used in a calculation/);
  console.log(`Record setters parity passed: ${expected.length} comparisons.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
