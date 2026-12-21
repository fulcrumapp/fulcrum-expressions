"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const names = ["GETRESULT", "ONCE", "SETRESULT"];
const fields = ["zero", "no", "empty", "nullish", "absent", "text"].map((name) => ({
  key: name, data_name: name, type: "TextField",
}));
const expressions = [
  { key: "write", dataName: "write", expression: "SETRESULT(12); 99" },
  { key: "read", dataName: "read", expression: "SETRESULT('saved'); GETRESULT()" },
  { key: "null", dataName: "null", expression: "SETRESULT(null); 'wrong'" },
  { key: "reset", dataName: "reset", expression: "GETRESULT() === undefined ? 'clean' : 'stale'" },
  ...fields.map(({ key, data_name }) => ({ key, dataName: data_name, expression: "ONCE('fallback')" })),
];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({ name: "prepare", form: {
    elements: fields,
    script: "ON('validate-record', function() { INVALID(SETRESULT('event')); INVALID(GETRESULT()); });",
  } });
  proxy.send({ name: "expressions", expressions });
  proxy.send({ name: "values", values: { zero: 0, no: false, empty: "", nullish: null, text: "kept" } });
  const first = proxy.send({ name: "evaluate" }).results;
  assert.deepStrictEqual(first.map((entry) => entry.value),
    [12, "saved", null, "clean", 0, false, "", "fallback", "fallback", "kept"]);
  const event = proxy.send({ name: "triggerDataEvent", event: { name: "validate-record" } }).results;
  assert.deepStrictEqual(event, [
    { type: "validation", key: null, message: "event" },
    { type: "validation", key: null, message: "event" },
  ]);
  const reopened = proxy.send({ name: "values", values: { zero: 0, no: false, empty: "", text: "reopened" } });
  assert.strictEqual(reopened.name, "values");
  const second = proxy.send({ name: "evaluate" }).results;
  assert.strictEqual(second[3].value, "clean");
  assert.strictEqual(second.at(-1).value, "reopened");
  proxy.send({ name: "expressions", expressions: [{ key: "restricted", dataName: "restricted", expression: "INVALID('bad')" }] });
  const restriction = proxy.send({ name: "evaluate" }).results;
  assert.match(restriction[0].error, /INVALID cannot be used in a calculation/);

  scope.$$runtime.isCalculation = true;
  const raw = scope.$$runtime.evaluateExpression({ key: "raw", dataName: "raw", expression: "SETRESULT([1, 2]); 3" });
  assert.strictEqual(raw.value, "1, 2");
  assert.deepStrictEqual(normalize(scope.$$runtime.$$result), [1, 2]);
  return normalize({ first, event, second, restriction, raw });
}

async function main() {
  const root = path.join(__dirname, "..");
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".calculation-routing-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"), "--project", path.join(__dirname, "tsconfig.calculation-result-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });
    const { createFunctionOverrides } = require(path.join(tmp, "migration/function-overrides"));
    const bridge = { read: () => ({}), configure: () => ({}), reset: () => ({}) };
    const overrides = createFunctionOverrides(bridge, () => [], () => []);
    for (const name of names) assert.strictEqual(Object.hasOwn(overrides, name), false, `${name}: standard routing stays legacy`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  await withContextCheckpoint("calculation-result", "calculationResultCheckpoint", ({ candidate, legacy }) => {
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name]);
  }
  assert.deepStrictEqual(observe(candidate), observe(legacy), "calculation result parity");
  console.log("Calculation result checkpoint: evaluator, event, restriction, and reopen-like parity passed.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
