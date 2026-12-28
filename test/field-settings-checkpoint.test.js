"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const names = [
  "SETDESCRIPTION", "SETDISABLED", "SETFORMATTRIBUTES", "SETHIDDEN", "SETLABEL",
  "SETMAXLENGTH", "SETMINLENGTH", "SETREADONLY", "SETREQUIRED",
];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({ name: "prepare", form: {
    elements: [
      { key: "field-key", data_name: "field", type: "TextField" },
      { key: "zero-key", data_name: "0", type: "TextField" },
    ],
    script: [
      "ON('validate-record', function() {",
      " SETFORMATTRIBUTES('field', {label:'first', unsupported:1, required:false});",
      " SETDISABLED('field', false); SETHIDDEN('field', null);",
      " SETFORMATTRIBUTES({label:'form'}); SETLABEL('missing', 'ignored');",
      "});",
    ].join("\n"),
  } });
  proxy.send({ name: "values", values: {}, customVariables: {} });
  const event = proxy.send({ name: "triggerDataEvent", event: { name: "validate-record" } }).results;
  assert.deepStrictEqual(event, [
    { type: "update-element", key: "field-key", attribute: "label", value: '"first"' },
    { type: "update-element", key: "field-key", attribute: "required", value: "false" },
    { type: "update-element", key: "field-key", attribute: "disabled", value: "false" },
    { type: "update-element", key: "field-key", attribute: "hidden", value: null },
    { type: "update-element", key: "@form", attribute: "label", value: '"form"' },
  ]);
  proxy.send({ name: "expressions", expressions: [
    { key: "blocked", dataName: "blocked", expression: "SETHIDDEN('field', false)" },
  ] });
  const calculation = proxy.send({ name: "evaluate" }).results;
  assert.strictEqual(calculation[0].error, "Error: SETHIDDEN cannot be used in a calculation");
  scope.$$runtime.setupValues();
  scope.$$runtime.isCalculation = false;
  const cases = [
    ["SETFORMATTRIBUTES", [{ label: "a", unsupported: 1, hidden: false }]],
    ["SETFORMATTRIBUTES", ["field", { unsupported: 1, label: "a", required: false }]],
    ["SETFORMATTRIBUTES", ["field", undefined]],
    ["SETFORMATTRIBUTES", ["field", null]],
    ["SETFORMATTRIBUTES", [0, { label: "zero" }]],
    ["SETFORMATTRIBUTES", ["field", Object.assign(Object.create({ required: true }), { label: "own" })]],
    ["SETFORMATTRIBUTES", ["missing", { label: "x" }]],
    ...["@form", "@status", "@project"].map((key) => ["SETFORMATTRIBUTES", [key, { label: "x", hidden: null }]]),
    ...names.filter((name) => name !== "SETFORMATTRIBUTES").flatMap((name) =>
      [[], [false], [null], [undefined], [0], [""], [true], [42]]
        .map((value) => [name, ["field", ...value]])),
    ["SETLABEL", ["field", { toString() { throw new Error("bad label"); } }]],
  ];
  const outcomes = cases.map(([name, args]) => {
    scope.$$runtime.results = [];
    let value, error;
    try { value = scope[name](...args); } catch (caught) { error = caught.toString(); }
    return normalize({ name, value, error, effects: scope.$$runtime.results });
  });
  return { event, calculation, outcomes };
}

withContextCheckpoint("field-settings", "fieldSettingsCheckpoint", ({ candidate, legacy }) => {
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name}: candidate installed`);
  }
  assert.deepStrictEqual(observe(candidate), observe(legacy), "field settings match legacy");
  console.log("Field settings checkpoint: event, calculation, raw return and effect parity passed.");
}).catch((error) => { console.error(error); process.exitCode = 1; });
