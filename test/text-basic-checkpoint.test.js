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

async function checkCheckpoint() {
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".text-basic-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.text-basic-checkpoint.json"),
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
      const { collectionsCheckpoint } = require("./migration/collections-checkpoint");
      const { textBasicCheckpoint } = require("./migration/text-basic-checkpoint");
      applyFunctionOverrides(functions, initialOverrides);
      applyFunctionOverrides(functions, conversionCheckpoint);
      applyFunctionOverrides(functions, collectionsCheckpoint);
      applyFunctionOverrides(functions, textBasicCheckpoint);
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);

    const candidate = createBundledAdapter(bundle, "Basic text checkpoint");
    const legacy = createBundledLegacyAdapter();
    const hybrid = createHybridAdapter();
    assertAdapterContracts(candidate);
    const checkpoint = require(path.join(tmp, "migration", "text-basic-checkpoint.js")).textBasicCheckpoint;
    assert.strictEqual(checkpoint.CONCAT, checkpoint.CONCATENATE, "CONCAT must alias CONCATENATE");
    const concat = require(path.join(tmp, "ts", "functions", "CONCAT.js")).default;
    const baselineCount = run(legacy, candidate);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required for text checkpoint");
    const matrixCount = run(legacy, candidate, matrix);
    let focusedCount = 0;

    function compare(name, makeArgs, expected) {
      const observations = [legacy, candidate, hybrid].map((adapter) => {
        const args = makeArgs();
        const before = normalize(args);
        const result = adapter.invoke(name, args);
        assert.deepStrictEqual(normalize(args), before, `${name}: input mutation`);
        if (arguments.length === 3) {
          assert.deepStrictEqual(normalize(result), normalize({ value: expected, results: [] }),
            `${name}: expected result`);
        }
        return normalize(result);
      });
      assert.deepStrictEqual(observations[1], observations[0], `${name}: legacy differential`);
      assert.deepStrictEqual(observations[2], observations[0], `${name}: production hybrid differential`);
      focusedCount += 1;
    }

    const scalarInputs = [
      () => [], () => [undefined], () => [null], () => [false], () => [true],
      () => [0], () => [-0], () => [65], () => [1.5], () => [NaN],
      () => [Infinity], () => [-Infinity], () => [""], () => [" \t\u00a0 "],
      () => ["a\x00\x08\x0b\x0c\x0e\x1fZ"], () => ["hello-WORLD\twoRLD"],
      () => ["😀é\u0301"], () => [[1, [2]]], () => [{ a: 1 }],
      () => [new Date("2020-01-02T03:04:05.000Z")], () => [/ab/g],
      () => [new Number(NaN)], () => [new String("Ab C")],
      () => [Symbol("text")], () => [123n], () => [Object.create(null)],
      () => [{ [Symbol.toStringTag]: "String", length: 7 }],
      () => [{ [Symbol.toStringTag]: "String", length: NaN }],
    ];
    for (const name of ["CHAR", "CLEAN", "CODE", "LEN", "LOWER", "PROPER", "TRIM", "UPPER"]) {
      for (const makeArgs of scalarInputs) compare(name, makeArgs);
    }

    compare("CLEAN", () => [], "");
    compare("CLEAN", () => [null], "");
    compare("CLEAN", () => ["a\x00\x08\x0b\x0c\x0e\x1fZ"], "aZ");
    const cleanError = normalize(legacy.invoke("CLEAN", [12]));
    assert.strictEqual(cleanError.error.name, "TypeError", "CLEAN invalid value must throw");
    assert.deepStrictEqual(normalize(candidate.invoke("CLEAN", [12])), cleanError, "CLEAN error parity");
    compare("PROPER", () => ["hello-WORLD\twoRLD"], "Hello-World\tWorld");
    compare("LEN", () => ["😀é\u0301"], 4);
    compare("CODE", () => ["😀"], 55357);

    const concatInputs = [
      () => [], () => [undefined], () => [null], () => [""],
      () => ["a", 1, null, false, {}, ["b", [2, undefined]]],
      () => [[["x"], [], [NaN, Infinity, -0]], new String("boxed"), new Number(3)],
      () => ["\ud83d\ude00", ["\u0301", ["é"]]],
    ];
    for (const makeArgs of concatInputs) {
      compare("CONCAT", makeArgs);
      compare("CONCATENATE", makeArgs);
      assert.deepStrictEqual(normalize(concat(...makeArgs())),
        normalize(legacy.invoke("CONCAT", makeArgs()).value), "direct CONCAT parity");
    }

    const stringInputs = [
      () => [], () => [undefined], () => [null], () => [""],
      () => [1, [2, [3, null]]], () => [NaN, Infinity, -Infinity, -0],
      () => [true, false, "text", {}], () => [new Number(NaN), new Number(1234.5)],
      () => [new Date("2020-01-02T03:04:05.000Z"), /ab/g],
      () => [{ choice_values: ["a", "", null, "b"], other_values: ["c"] }],
      () => [{ choice_values: [], other_values: ["other"] }],
      () => [{ choice_values: ["a", false, 0, "b"], other_values: [undefined, "c"] }],
      () => [{ choice_values: "choice", other_values: ["other"] }],
      () => [{ choice_values: ["a"], other_values: {
        0: "b", length: 1, [Symbol.isConcatSpreadable]: true,
      } }],
      () => [{ photo_id: "p" }, { video_id: "v" }, { audio_id: "a" },
        { signature_id: "s" }, { record_id: "r" }, { id: "i" }],
      () => [{ toString() { return "custom"; } }],
      () => [{ toString: null }],
      () => [Symbol("text")], () => [123n], () => [Object.create(null)],
    ];
    for (const makeArgs of stringInputs) compare("STRING", makeArgs);
    compare("STRING", () => [NaN], "NaN");

    function observeChoiceReads(adapter) {
      let reads = 0;
      const value = {
        get choice_values() { reads += 1; return ["a"]; },
        other_values: ["b"],
      };
      return { result: normalize(adapter.invoke("STRING", [value])), reads };
    }
    assert.deepStrictEqual(observeChoiceReads(candidate), observeChoiceReads(legacy), "STRING choice reads");

    const choiceValues = require(path.join(tmp, "ts", "functions", "CHOICEVALUES.js")).default;
    for (const makeArgs of [
      () => [], () => [null], () => [undefined], () => [{}],
      () => [{ choice_values: null, other_values: null }],
      () => [{ choice_values: [], other_values: ["other"] }],
      () => [{ choice_values: ["a", "", 0, false], other_values: ["b"] }],
      () => [{ choice_values: "choice", other_values: ["other"] }],
    ]) {
      assert.deepStrictEqual(normalize({ value: choiceValues(...makeArgs()), results: [] }),
        normalize(legacy.invoke("CHOICEVALUES", makeArgs())), "STRING choice dependency parity");
      focusedCount += 1;
    }

    const textCases = [
      ["FIND", () => ["", "abc", 2]],
      ["FIND", () => ["😀", "a😀b"]],
      ["FIND", () => ["b", "abc"]],
      ["FIND", () => ["b", "abc", null]],
      ["FIND", () => [2, [1, 2, 3]]],
      ["FIND", () => ["B", "aBc"]],
      ["SEARCH", () => ["", "abc", 3]],
      ["SEARCH", () => ["B", "aBc"]],
      ["SEARCH", () => ["B", "aBc", undefined]],
      ["SEARCH", () => ["B", "aBc", null]],
      ["REPLACE", () => ["😀abc", 2, 1, "x"]],
      ["REPLACE", () => ["abc", 1, 1]],
      ["REPLACE", () => ["abc", 1, 1, null]],
      ["REPLACE", () => ["abc", 1, 1, undefined]],
      ["SUBSTITUTE", () => ["abc abc abc", "abc", "x"]],
      ["SUBSTITUTE", () => ["abc abc abc", "abc", "x", 2]],
      ["SUBSTITUTE", () => ["abc abc abc", "abc", "x", null]],
      ["SUBSTITUTE", () => ["abc", "", "x", 1]],
      ["SUBSTITUTE", () => ["a.a", ".", "x"]],
      ["SUBSTITUTE", () => ["a[a", "[", "x"]],
      ["LEFT", () => ["😀ab", 2]],
      ["MID", () => ["😀ab", 2, 2]],
      ["RIGHT", () => ["😀ab"]],
      ["RIGHT", () => ["😀ab", null]],
      ["LPAD", () => ["a", 3, "0"]],
      ["LPAD", () => [null, 3, null]],
      ["RPAD", () => ["a", 3, "0"]],
      ["RPAD", () => ["a", -1, null]],
      ["CONTAINS", () => ["😀abc", ""]],
      ["FORMAT", () => ["%s: %d", "value", 2]],
      ["FORMAT", () => []],
      ["FORMAT", () => [{ a: ["x", 2] }, null]],
      ["INSPECT", () => [{ a: ["x", 2] }]],
      ["INSPECT", () => ["a\nb"]],
    ];
    for (const [name, makeArgs] of textCases) compare(name, makeArgs);

    console.log(`Text parity passed: ${baselineCount + matrixCount} corpus cases and ${focusedCount} focused cases across the test-only checkpoint and production hybrid.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
