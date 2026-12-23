"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const names = ["INVALID", "SHOWERRORS", "SETMODE"];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({ name: "prepare", form: {
    elements: [
      { key: "field-key", data_name: "field", type: "TextField" },
      { key: "zero-key", data_name: "0", type: "TextField" },
    ],
    script: [
      "ON('validate-record', function() {",
      "  INVALID(); INVALID('general'); INVALID('field', 42);",
      "  INVALID('unknown', false); INVALID(0, 'zero');",
      "  INVALID(SETMODE('edit')); INVALID(MODE());",
      "  INVALID(SHOWERRORS(null));",
      "});",
    ].join("\n"),
  } });
  proxy.send({ name: "values", values: {}, featureVariables: { featureIsNew: false } });
  const event = proxy.send({ name: "triggerDataEvent", event: { name: "validate-record" } }).results;
  assert.deepStrictEqual(event, [
    { type: "validation", key: null, message: null },
    { type: "validation", key: null, message: "general" },
    { type: "validation", key: "field-key", message: "42" },
    { type: "validation", key: "unknown", message: "false" },
    { type: "validation", key: "zero-key", message: "zero" },
    { type: "validation", key: null, message: "edit" },
    { type: "validation", key: null, message: "edit" },
    { type: "validation", key: null, message: "true" },
  ]);
  proxy.send({ name: "expressions", expressions: [
    { key: "on", dataName: "on", expression: "SHOWERRORS(); undefined" },
    { key: "off", dataName: "off", expression: "SHOWERRORS(false); undefined" },
    { key: "null", dataName: "null", expression: "SHOWERRORS(null); undefined" },
    { key: "mode", dataName: "mode", expression: "SETMODE('view'); MODE()" },
    { key: "invalid", dataName: "invalid", expression: "INVALID('bad')" },
    { key: "bad-mode", dataName: "bad_mode", expression: "SETMODE(123)" },
  ] });
  const calculations = proxy.send({ name: "evaluate" }).results;
  assert.deepStrictEqual(calculations.map((entry) => entry.error), [
    "[Undefined]", null, "[Undefined]", null,
    "Error: INVALID cannot be used in a calculation", "Error: mode must be a string",
  ]);
  assert.strictEqual(calculations[3].value, "view");
  assert.strictEqual(scope.MODE(), "view");
  proxy.send({ name: "values", values: {}, featureVariables: { featureIsNew: false } });
  const reopened = proxy.send({ name: "triggerDataEvent", event: { name: "validate-record" } }).results;
  assert.deepStrictEqual(reopened, event);

  scope.$$runtime.isCalculation = false;
  const outcomes = [];
  for (const [name, args] of [
    ["INVALID", [null]], ["INVALID", ["field", null]], ["INVALID", [null, "message"]],
    ["INVALID", [undefined]], ["INVALID", ["field", undefined]],
    ["INVALID", ["extra", "message", "ignored"]],
    ["SHOWERRORS", []], ["SHOWERRORS", [undefined]], ["SHOWERRORS", [null]],
    ["SHOWERRORS", [false]], ["SHOWERRORS", [0]], ["SHOWERRORS", [""]],
    ["SETMODE", [""]], ["SETMODE", [new String("edit")]],
    ["SETMODE", [null]], ["SETMODE", [undefined]], ["SETMODE", [false]], ["SETMODE", [42]],
  ]) {
    let value;
    let error;
    try { value = scope[name](...args); } catch (caught) { error = caught.toString(); }
    outcomes.push(normalize({ name, value, error, mode: scope.MODE(), showErrors: scope.$$runtime.showErrors }));
  }
  return normalize({ event, calculations, reopened, outcomes });
}

async function main() {
  const root = path.join(__dirname, "..");
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".validation-routing-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"), "--project", path.join(__dirname, "tsconfig.validation-mode-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });
    const { createFunctionOverrides } = require(path.join(tmp, "migration/function-overrides"));
    const bridge = { read: () => ({}), configure: () => ({}), reset: () => ({}) };
    const overrides = createFunctionOverrides(bridge, () => [], () => []);
    for (const name of names) assert.strictEqual(Object.hasOwn(overrides, name), false, `${name}: standard routing stays legacy`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  await withContextCheckpoint("validation-mode", "validationModeCheckpoint", ({ candidate, legacy }) => {
    for (const name of names) assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name]);
    assert.deepStrictEqual(observe(candidate), observe(legacy), "validation and mode parity");
    console.log("Validation/mode checkpoint: event ordering, errors, mode, and reopen-like parity passed.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
