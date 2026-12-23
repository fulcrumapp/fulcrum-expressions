"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form: baseForm, values } = require("./variables.json");

function mockHost(initial, effects) {
  let working = structuredClone(initial);
  const saved = [];
  for (const effect of effects) {
    if (effect.type === "set-value") {
      working[effect.key] = JSON.parse(effect.value);
    } else if (effect.type === "save") {
      saved.push(structuredClone(working));
    } else {
      throw new Error(`Unexpected mock host effect: ${effect.type}`);
    }
  }
  return { saved, reopened: structuredClone(saved.at(-1)), working };
}

function observe(scope) {
  const proxy = attachProxy(scope);
  const form = JSON.parse(JSON.stringify(baseForm));
  form.script = "ON('load-record', function() { SETVALUE('name', 'first'); SAVE(); SETSTATUS('open'); SETVALUE('name', 'second'); SETLOCATION(1, 2); SAVE(); });";
  proxy.send({ name: "prepare", form });
  proxy.send({ name: "values", values: values.form_values, customVariables: {} });
  const first = proxy.send({ name: "triggerDataEvent", event: { name: "load-record" } }).results;
  const second = proxy.send({ name: "triggerDataEvent", event: { name: "load-record" } }).results;
  const initial = { "97ab": "original", untouched: { nested: ["keep"] }, "@status": "new" };
  const host = mockHost(initial, first);
  proxy.send({ name: "expressions", expressions: [
    { key: "save-calc", dataName: "save_calc", expression: "SAVE()" },
  ] });
  const calculation = proxy.send({ name: "evaluate" }).results;
  return normalize({ first, second, host, calculation });
}

withContextCheckpoint("record-save", "recordSaveCheckpoint", ({ candidate, legacy }) => {
  const expected = observe(legacy);
  assert.deepStrictEqual(observe(candidate), expected, "save and write sequencing matches legacy");
  assert.deepStrictEqual(expected.first.map(({ type }) => type), [
    "set-value", "save", "set-value", "set-value", "set-value", "save",
  ]);
  assert.deepStrictEqual(expected.second, expected.first, "each event starts with fresh effects");
  assert.strictEqual(expected.host.saved[0]["97ab"], "first");
  assert.strictEqual(expected.host.reopened["97ab"], "second");
  assert.strictEqual(expected.host.reopened["@status"], "open");
  assert.deepStrictEqual(expected.host.reopened["@geometry"], { type: "Point", coordinates: [2, 1] });
  assert.deepStrictEqual(expected.host.reopened.untouched, { nested: ["keep"] });
  assert.strictEqual(expected.calculation[0].type, "save");
  console.log("Save parity passed: event, calculation, repeated writes and mock save/reopen.");
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
