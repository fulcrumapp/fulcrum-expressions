"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { promisify } = require("util");
const browserify = require("browserify");
const { minify } = require("terser");
const {
  assertAdapterContracts,
  createBundledAdapter,
  createBundledLegacyAdapter,
  loadMatrix,
  normalize,
  run,
} = require("./contract-runner");

const root = path.join(__dirname, "..");
const checkpointCases = [
  ["NUM", [], NaN],
  ["NUM", ["12px"], NaN],
  ["NUM", ["0x10"], 0],
  ["NUM", [[-12.5]], -12.5],
  ["NUM", [-0], 0],
  ["NUMS", [undefined, "3", "3px", false, 0, [2, 4], ["2"]], [NaN, 3, NaN, NaN, 0, NaN, 2]],
  ["N", ["2"], 0],
  ["N", [true], 1],
  ["N", [-0], -0],
  ["T", [null], ""],
  ["T", [false], "false"],
  ["T", [[0, false]], "0,false"],
  ["TYPEOF", [undefined], "undefined"],
  ["TYPEOF", [new Number(NaN)], "nan"],
  ["TYPEOF", [new Date(0)], "date"],
  ["TYPEOF", [[0, false]], "array"],
  ["EXISTS", [], true],
  ["EXISTS", [0, false, [0]], true],
  ["EXISTS", [42, " \t\u00a0"], false],
  ["EXISTS", [{ choice_values: [], other_values: ["other"] }], true],
  ["EXISTS", [{ choice_values: null, other_values: [] }], false],
  ["ABS", ["12px"], NaN],
  ["ISNUMBER", ["12px"], false],
  ["AND", [], true],
];

async function checkCheckpoint() {
  // Keep the candidate bundle outside the release artifact tree.
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".conversion-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.conversion-checkpoint.json"),
      "--noEmit", "false",
      "--outDir", tmp,
    ], { stdio: "inherit" });

    const entry = path.join(tmp, "entry.js");
    const runtimeRequire = (file) => `require(${JSON.stringify(path.join(root, file))})`;
    fs.writeFileSync(entry, `
      const functions = ${runtimeRequire("functions.coffee")};
      const applyFunctionOverrides = ${runtimeRequire("migration/apply-function-overrides.js")};
      const { functionOverrides } = require("./migration/function-overrides");
      const { conversionCheckpoint } = require("./migration/conversion-checkpoint");
      applyFunctionOverrides(functions, functionOverrides);
      applyFunctionOverrides(functions, conversionCheckpoint);
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);

    const candidate = createBundledAdapter(bundle, "Conversion checkpoint");
    const legacy = createBundledLegacyAdapter();
    assertAdapterContracts(candidate);
    const baselineCount = run(legacy, candidate);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required for conversion checkpoint");
    const matrixCount = run(legacy, candidate, matrix);

    for (const [name, args, expected] of checkpointCases) {
      const label = `${name}${JSON.stringify(args)}`;
      const expectedResult = normalize({ value: expected, results: [] });
      assert.deepStrictEqual(normalize(legacy.invoke(name, args)), expectedResult, `${label}: legacy result`);
      assert.deepStrictEqual(normalize(candidate.invoke(name, args)), expectedResult, `${label}: checkpoint result`);
    }

    const errorCases = [
      ["NUM", [Symbol("not numeric")], TypeError, /convert a Symbol value to a number/],
      ["T", [{ toString: null }], TypeError, /\.toString is not a function/],
      ["EXISTS", [null, { get choice_values() { throw new Error("choice getter"); } }], Error, /^choice getter$/],
    ];
    for (const [name, args, errorType, message] of errorCases) {
      const legacyResult = normalize(legacy.invoke(name, args));
      assert.strictEqual(legacyResult.error?.name, errorType.name, `${name}: legacy error type`);
      assert.match(legacyResult.error.message, message, `${name}: legacy error message`);
      assert.deepStrictEqual(normalize(candidate.invoke(name, args)), legacyResult, `${name}: checkpoint error`);
    }
    console.log(`Conversion checkpoint parity passed: ${baselineCount + matrixCount} corpus and ${checkpointCases.length + errorCases.length} focused cases (test-only bundle).`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
