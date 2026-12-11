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
  createHybridAdapter,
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
  ["ABS", [], NaN],
  ["ABS", ["12px"], NaN],
  ["ABS", [-0], 0],
  ["CEILING", [-4.3, 2], -4],
  ["CEILING", [-4.3, -2], -4],
  ["CEILING", [5, null], 5],
  ["CEILING", [Infinity], Infinity],
  ["CEILING", [-Infinity], -Infinity],
  ["EVEN", [-3.4], -2],
  ["EVEN", [3.4], 4],
  ["EVEN", [Infinity], Infinity],
  ["FLOOR", [-4.3, 2], -6],
  ["FLOOR", [5, null], 5],
  ["FLOOR", [Infinity], NaN],
  ["INT", [-1.2], -2],
  ["ISEVEN", [2.5], true],
  ["ISEVEN", [-1.5], false],
  ["ISODD", [1.5], true],
  ["ISODD", [-2.5], false],
  ["MOD", [-5, 3], 2],
  ["MOD", [5, -3], -2],
  ["MOD", [5, 0], NaN],
  ["ODD", [-2.3], -3],
  ["ODD", [Infinity], Infinity],
  ["PRECISION", [1.2300], 2],
  ["PRECISION", [1e-7], 0],
  ["PRECISION", [Infinity], NaN],
  ["QUOTIENT", [-5, 2], -2],
  ["QUOTIENT", [5, -2], -2],
  ["QUOTIENT", [5, 0], NaN],
  ["ROUND", [-1.5], -1],
  ["ROUND", [-0.1], -0],
  ["ROUND", [1.5, null], 2],
  ["ROUNDDOWN", [-0.1], -0],
  ["ROUNDDOWN", [0], -0],
  ["ROUNDDOWN", [1.5, null], 1],
  ["ROUNDUP", [-0.1], -1],
  ["ROUNDUP", [0], -0],
  ["ROUNDUP", [1.5, null], 2],
  ["SIGN", [-0], 0],
  ["SIGN", [Infinity], 1],
  ["SIGN", [-Infinity], -1],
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
      const { initialOverrides } = require("./migration/function-overrides");
      const { conversionCheckpoint } = require("./migration/conversion-checkpoint");
      const { scalarMathCheckpoint } = require("./migration/scalar-math-checkpoint");
      applyFunctionOverrides(functions, initialOverrides);
      applyFunctionOverrides(functions, conversionCheckpoint);
      applyFunctionOverrides(functions, scalarMathCheckpoint);
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);

    const candidate = createBundledAdapter(bundle, "Conversion checkpoint");
    const legacy = createBundledLegacyAdapter();
    const hybrid = createHybridAdapter();
    const scalarMathCheckpoint = require(path.join(tmp, "migration", "scalar-math-checkpoint.js"))
      .scalarMathCheckpoint;
    assertAdapterContracts(candidate);
    assert.strictEqual(scalarMathCheckpoint.INT, scalarMathCheckpoint.FLOOR, "INT must alias FLOOR");
    const baselineCount = run(legacy, candidate);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required for conversion checkpoint");
    const matrixCount = run(legacy, candidate, matrix);

    for (const [name, args, expected] of checkpointCases) {
      const label = `${name}${JSON.stringify(args)}`;
      const expectedResult = normalize({ value: expected, results: [] });
      assert.deepStrictEqual(normalize(legacy.invoke(name, args)), expectedResult, `${label}: legacy result`);
      assert.deepStrictEqual(normalize(candidate.invoke(name, args)), expectedResult, `${label}: checkpoint result`);
      assert.deepStrictEqual(normalize(hybrid.invoke(name, args)), expectedResult, `${label}: production result`);
    }

    const errorCases = [
      ["NUM", [Symbol("not numeric")], TypeError, /convert a Symbol value to a number/],
      ["T", [{ toString: null }], TypeError, /\.toString is not a function/],
      ["EXISTS", [null, { get choice_values() { throw new Error("choice getter"); } }], Error, /^choice getter$/],
      ["ABS", [1, Symbol("unused extra argument")], TypeError, /convert a Symbol value to a number/],
      ["ROUND", [Symbol("not numeric")], TypeError, /convert a Symbol value to a number/],
    ];
    for (const [name, args, errorType, message] of errorCases) {
      const legacyResult = normalize(legacy.invoke(name, args));
      assert.strictEqual(legacyResult.error?.name, errorType.name, `${name}: legacy error type`);
      assert.match(legacyResult.error.message, message, `${name}: legacy error message`);
      assert.deepStrictEqual(normalize(candidate.invoke(name, args)), legacyResult, `${name}: checkpoint error`);
      assert.deepStrictEqual(normalize(hybrid.invoke(name, args)), legacyResult, `${name}: production error`);
    }
    const scalarCases = [
      ["LOG", [100]], ["LOG", [100, null]], ["LOG", [100, 0]], ["LOG", [100, "bad"]],
      ["LOG", [100, 1]], ["LOG10", [-1]], ["POWER", [NaN, 0]],
      ["LN", [0]], ["SQRT", [-1]], ["SQRTPI", [2]], ["EXP", [Infinity]],
      ["ACOS", [1.01]], ["ACOSH", [0.99]], ["COS", [Infinity]], ["COSH", [-5]],
      ["DEGREES", [Infinity]], ["RADIANS", [180]], ["SIN", [-0]], ["SINH", [-5]],
    ];
    for (const name of ["ABS", "ACOS", "COS", "EXP", "LN", "SIN", "SQRT"]) {
      scalarCases.push([name, [1, Symbol("unused extra argument")]]);
    }
    for (const [name, args] of scalarCases) {
      assert.deepStrictEqual(normalize(hybrid.invoke(name, args)), normalize(legacy.invoke(name, args)),
        `${name}: production hybrid differential`);
    }
    function observeMathFactory(adapter) {
      const { value: wrapped } = adapter.invoke("MATH_FUNC", [function (...values) {
        return { receiver: Object.prototype.toString.call(this), values };
      }]);
      assert.strictEqual(typeof wrapped, "function");
      assert.throws(() => wrapped(Symbol("invalid")), /convert a Symbol value to a number/);
      return normalize([wrapped(), wrapped("2.5", [3], "bad", null)]);
    }
    assert.deepStrictEqual(observeMathFactory(hybrid), observeMathFactory(legacy), "MATH_FUNC callable parity");
    console.log(`Scalar math parity passed: ${baselineCount + matrixCount} checkpoint corpus cases, ${checkpointCases.length + errorCases.length} shared focused cases, and ${scalarCases.length + 1} additional production hybrid cases.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
