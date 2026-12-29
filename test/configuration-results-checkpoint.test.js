"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({ name: "prepare", form: {
    elements: [],
    script: [
      "ON('validate-record', function() {",
      " SETCONFIGURATION({title:'Example', unsupported:true, allow_draft_records:false,",
      " auto_populate_minimum_accuracy:0, photo_quality:'', allow_manual_location:null});",
      "});",
    ].join("\n"),
  } });
  proxy.send({ name: "values", values: {}, customVariables: {} });
  const event = proxy.send({ name: "triggerDataEvent", event: { name: "validate-record" } }).results;
  assert.deepStrictEqual(event, [
    { type: "configure", attribute: "title", value: '"Example"' },
    { type: "configure", attribute: "allow_draft_records", value: "false" },
    { type: "configure", attribute: "auto_populate_minimum_accuracy", value: "0" },
    { type: "configure", attribute: "photo_quality", value: '""' },
    { type: "configure", attribute: "allow_manual_location", value: null },
  ]);
  proxy.send({ name: "expressions", expressions: [
    { key: "blocked", dataName: "blocked", expression: "SETCONFIGURATION({title:'x'})" },
  ] });
  const calculation = proxy.send({ name: "evaluate" }).results;
  assert.strictEqual(calculation[0].error, "Error: SETCONFIGURATION cannot be used in a calculation");
  scope.$$runtime.setupValues();
  scope.$$runtime.isCalculation = false;
  const circular = {};
  circular.self = circular;
  const cases = [
    [], [undefined], [null], [{}],
    [{ title: "before", unknown: 1, allow_draft_records: false }],
    [{ unknown: 1, auto_populate_location: true, title: "" }],
    [{ title: undefined, photo_quality: null, auto_populate_minimum_accuracy: 0 }],
    [Object.assign(Object.create({ title: "inherited" }), { allow_photo_gallery: false })],
    [{ title: circular }], [{ title: { toJSON() { throw new Error("bad configuration"); } } }],
  ];
  const outcomes = cases.map((args) => {
    scope.$$runtime.results = [];
    let value, error;
    try { value = scope.SETCONFIGURATION(...args); } catch (caught) { error = caught.toString(); }
    return normalize({ value, error, effects: scope.$$runtime.results });
  });
  return { event, calculation, outcomes };
}

withContextCheckpoint("configuration-results", "configurationResultsCheckpoint", ({ candidate, legacy }) => {
  assert.strictEqual(candidate.$$runtime.functions.SETCONFIGURATION, candidate.__candidate.SETCONFIGURATION);
  assert.deepStrictEqual(observe(candidate), observe(legacy), "configuration results match legacy");
  console.log("Configuration results checkpoint: event, calculation, raw return and effect parity passed.");
}).catch((error) => { console.error(error); process.exitCode = 1; });
