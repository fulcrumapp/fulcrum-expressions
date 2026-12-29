"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const names = [
  "SETCHOICEFILTER", "SETCHOICES", "SETPROJECTHIDDEN", "SETPROJECTREADONLY",
  "SETSTATUSFILTER", "SETSTATUSHIDDEN", "SETSTATUSREADONLY",
];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({ name: "prepare", form: {
    elements: [{ key: "choice-key", data_name: "choice", type: "ChoiceField" }],
    script: [
      "ON('validate-record', function() {",
      " SETCHOICES('choice', ['one', 2, ['Three', 3], {label:'Four', value:'4'}]);",
      " SETCHOICEFILTER('choice', ['one', false, ['two']]);",
      " SETSTATUSFILTER(['open']); SETSTATUSHIDDEN(false); SETSTATUSREADONLY(null);",
      " SETPROJECTHIDDEN(true); SETPROJECTREADONLY(false);",
      "});",
    ].join("\n"),
  } });
  proxy.send({ name: "values", values: {}, customVariables: {} });
  const event = proxy.send({ name: "triggerDataEvent", event: { name: "validate-record" } }).results;
  assert.deepStrictEqual(event, [
    { type: "update-element", key: "choice-key", attribute: "choices", value: '[{"label":"one","value":"one"},{"label":"2","value":"2"},{"label":"Three","value":"3"},{"label":"Four","value":"4"}]' },
    { type: "update-element", key: "choice-key", attribute: "choice_filter", value: '["one","two"]' },
    { type: "update-element", key: "@status", attribute: "choice_filter", value: '["open"]' },
    { type: "update-element", key: "@status", attribute: "hidden", value: "false" },
    { type: "update-element", key: "@status", attribute: "disabled", value: null },
    { type: "update-element", key: "@project", attribute: "hidden", value: "true" },
    { type: "update-element", key: "@project", attribute: "disabled", value: "false" },
  ]);
  proxy.send({ name: "expressions", expressions: [
    { key: "blocked", dataName: "blocked", expression: "SETCHOICES('choice', [])" },
  ] });
  const calculation = proxy.send({ name: "evaluate" }).results;
  assert.strictEqual(calculation[0].error, "Error: SETCHOICES cannot be used in a calculation");
  scope.$$runtime.setupValues();
  scope.$$runtime.isCalculation = false;
  const choiceValues = [
    [], [null, undefined, "a", 3, [], ["only"], ["name", 0], {}, { value: 42 },
      { label: null, value: 3 }, { label: "x", value: false }, { label: 0, value: 5 }],
    null, undefined, false, "bad", 0,
  ];
  const filterValues = [undefined, null, false, 0, "", "open", [], ["x", [0, ["y"]], null, true]];
  const cases = [
    ...choiceValues.map((value) => ["SETCHOICES", ["choice", value]]),
    ["SETCHOICES", ["choice"]],
    ...filterValues.map((value) => ["SETCHOICEFILTER", ["choice", value]]),
    ["SETCHOICEFILTER", ["choice"]],
    ...names.slice(2).flatMap((name) =>
      [[], [undefined], [null], [false], [true], [["a", false, "b"]]]
        .map((args) => [name, args])),
    ["SETCHOICES", ["missing", ["x"]]],
    ["SETFORMATTRIBUTES", ["choice", { choices: [], unsupported: 1, choice_filter: ["x"] }]],
    ["SETCHOICES", ["choice", [{ label: { toString() { throw new Error("bad choice"); } } }]]],
  ];
  const outcomes = cases.map(([name, args]) => {
    scope.$$runtime.results = [];
    let value, error;
    try { value = scope[name](...args); } catch (caught) { error = caught.toString(); }
    return normalize({ name, value, error, effects: scope.$$runtime.results });
  });
  return { event, calculation, outcomes };
}

withContextCheckpoint("choice-settings", "choiceSettingsCheckpoint", ({ candidate, legacy }) => {
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name}: candidate installed`);
  }
  assert.deepStrictEqual(observe(candidate), observe(legacy), "choice settings match legacy");
  console.log("Choice settings checkpoint: event, calculation, raw return and effect parity passed.");
}).catch((error) => { console.error(error); process.exitCode = 1; });
