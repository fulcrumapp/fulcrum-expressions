"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form: baseForm, values: baseValues } = require("./variables.json");

const choiceFields = [
  { key: "empty-choice-key", data_name: "empty_choice", value: { choice_values: [], other_values: [] } },
  { key: "other-choice-key", data_name: "other_choice", value: { choice_values: ["selected"], other_values: ["custom"] } },
  { key: "other-only-key", data_name: "other_only", value: { choice_values: null, other_values: ["custom only"] } },
  { key: "null-choice-key", data_name: "null_choice", value: { choice_values: null, other_values: null } },
];

const form = {
  ...baseForm,
  elements: [
    ...baseForm.elements,
    ...choiceFields.map(({ key, data_name }) => ({
      type: "ChoiceField", key, data_name, label: data_name,
      hidden: false, disabled: false, required: false, choices: [],
    })),
  ],
};

const values = {
  ...baseValues.form_values,
  "3620": { choice_values: ["form choice"], other_values: [] },
  ...Object.fromEntries(choiceFields.map(({ key, value }) => [key, value])),
};

const expressions = [
  "CHOICEVALUE(VALUE('choice_field'))",
  "CHOICEVALUES(VALUE('choice_field'))",
  "HASOTHER(VALUE('choice_field'))",
  "ISSELECTED(VALUE('choice_field'), 'form choice')",
  "CHOICEVALUE(VALUE('other_choice'))",
  "CHOICEVALUES(VALUE('other_choice'))",
  "HASOTHER(VALUE('other_choice'))",
  "ISSELECTED(VALUE('other_choice'), 'custom')",
  "ISSELECTED(VALUE('other_choice'), ['selected', 'custom'])",
  "OTHER(VALUE('other_choice'))",
  "CHOICEVALUE(VALUE('other_only'))",
  "CHOICEVALUES(VALUE('other_only'))",
  "OTHER(VALUE('other_only'))",
  "CHOICEVALUE(VALUE('empty_choice'))",
  "CHOICEVALUES(VALUE('empty_choice'))",
  "HASOTHER(VALUE('empty_choice'))",
  "OTHER(VALUE('empty_choice'))",
  "CHOICEVALUES(VALUE('null_choice'))",
  "OTHER(VALUE('null_choice'))",
  "ISSELECTED(VALUE('null_choice'), 'missing')",
  "REPEATABLEVALUES(VALUE('items'), 'cost')",
  "REPEATABLEVALUES(VALUE('items'), ['child_items', 'child_item_cost'])",
  "REPEATABLEVALUES(VALUE('items'), ['child_items', 'grandchild_items', 'grandchild_item_cost'])",
  "REPEATABLEVALUES(VALUE('items'), 'missing')",
  "REPEATABLEVALUES(VALUE('items'), 'name')",
  "REPEATABLEVALUES(null, 'cost')",
  "REPEATABLESUM(VALUE('items'), 'cost')",
  "REPEATABLESUM(VALUE('items'), ['child_items', 'child_item_cost'])",
  "REPEATABLESUM(VALUE('items'), 'child_item_cost')",
];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({
    name: "expressions",
    expressions: expressions.map((expression, index) => ({
      key: String(index), dataName: `candidate_${index}`, expression,
    })),
  });
  proxy.send({ name: "prepare", form: JSON.parse(JSON.stringify(form)) });
  proxy.send({ name: "values", values, customVariables: {} });
  return proxy.send({ name: "evaluate" }).results.map((result) => normalize(result));
}

withContextCheckpoint("choice-repeatable", "choiceRepeatableCheckpoint", ({ candidate, legacy }) => {
  const names = Object.keys(candidate.__candidate).sort();
  assert.deepStrictEqual(names, [
    "CHOICEVALUE", "CHOICEVALUES", "HASOTHER", "ISSELECTED", "OTHER",
    "REPEATABLESUM", "REPEATABLEVALUES",
  ]);
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
  }

  const expected = observe(legacy);
  const actual = observe(candidate);
  assert.deepStrictEqual(actual, expected, "choice and repeatable results match complete legacy");
  assert.strictEqual(expected[3].value, true);
  assert.strictEqual(expected[7].value, true);
  assert.strictEqual(expected[8].value, true);
  assert.strictEqual(expected[9].value, "custom");
  assert.strictEqual(expected[12].value, "custom only");
  assert.strictEqual(expected[21].value, "4, 5, 10, ");
  assert.strictEqual(expected[22].value, ", 21, , ");
  assert.strictEqual(expected[26].value, 6);
  assert.strictEqual(expected[27].value, 19);
  console.log(`Choice/repeatable parity passed: ${expressions.length} expressions compared with complete legacy.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
