"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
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
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".collections-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.collections-checkpoint.json"),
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
      applyFunctionOverrides(functions, initialOverrides);
      applyFunctionOverrides(functions, conversionCheckpoint);
      applyFunctionOverrides(functions, collectionsCheckpoint);
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);

    const candidate = createBundledAdapter(bundle, "Collections checkpoint");
    const legacy = createBundledLegacyAdapter();
    assertAdapterContracts(candidate);
    const baselineCount = run(legacy, candidate);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required for collections checkpoint");
    const matrixCount = run(legacy, candidate, matrix);
    let focusedCount = 0;

    function compare(name, makeArgs, expected) {
      const observations = [legacy, candidate].map((adapter) => {
        const args = makeArgs();
        const before = normalize(args);
        const result = adapter.invoke(name, args);
        assert.deepStrictEqual(normalize(args), before, `${name}: input mutation`);
        if (arguments.length === 3) {
          assert.deepStrictEqual(normalize(result), normalize({ value: expected, results: [] }),
            `${name}: expected result`);
        }
        return {
          result: normalize(result),
          keys: result.value && typeof result.value === "object" ? Object.keys(result.value) : [],
        };
      });
      assert.deepStrictEqual(observations[1], observations[0], `${name}: legacy differential`);
      focusedCount += 1;
    }

    compare("ARRAY", () => [1, [2, [], [null, undefined, 3]], "4"], [1, 2, null, undefined, 3, "4"]);
    compare("FLATTEN", () => [[1, [2, [], [3]], null]], [1, 2, 3, null]);
    for (const name of ["ARRAY", "FLATTEN"]) {
      compare(name, () => [[, [1, , [2]]]], [undefined, 1, undefined, 2]);
      compare(name, () => [(function() { return arguments; })(1, [2, 3])]);
    }
    compare("COMPACT", () => [[null, undefined, "", 0, false, NaN, [], {}]]);
    compare("COUNT", () => [[null, undefined, 0, "2", "12px", "0x10", false, "", " ", [3], [3, 4],
      NaN, Infinity, -Infinity]], 4);
    compare("COUNT", () => [[1], Symbol("ignored extra argument")], 1);
    compare("COUNT", () => [[new Number(2), new String("3"), true, -0]], 3);
    compare("COUNTA", () => ["first", ["second", [0, false, null]], " \t\u00a0"], 4);
    compare("COUNTA", () => [{}, { choice_values: [], other_values: [] },
      { choice_values: null, other_values: ["other"] }, NaN], 1);
    compare("COUNTBLANK", () => ["", " \t\u00a0", [null, [undefined, []]], {}, NaN, false, 0], 4);
    compare("COUNTBLANK", () => [new String(" \t"), new String("text")], 1);

    for (const name of ["ARRAY", "COMPACT", "COUNT", "COUNTA", "COUNTBLANK", "FLATTEN",
      "GROUP", "SORT", "UNIQUE"]) {
      for (const makeArgs of [() => [], () => [[]], () => [[[], [[]]]],
        () => [undefined], () => [null], () => ["text"], () => [false], () => [0]]) {
        compare(name, makeArgs);
      }
    }

    for (const name of ["FIRST", "LAST"]) {
      for (const makeValue of [() => [1], () => [1, 2, 3], () => [], () => "abc",
        () => "", () => null, () => undefined, () => 2, () => ({ 0: "a", 1: "b", length: 2 })]) {
        compare(name, () => [makeValue()]);
        for (const count of [undefined, null, 0, 1, 2, 5, -1, 1.5, "2", false, NaN]) {
          compare(name, () => [makeValue(), count]);
        }
      }
      compare(name, () => [[1], 0], []);
      compare(name, () => [[1], 1], [1]);
      compare(name, () => [null, 2], []);
    }

    compare("GROUP", () => [3, [1, 3], 2], { 1: [1], 2: [2], 3: [3, 3] });
    compare("SORT", () => [3, [1, 3], 2], [1, 2, 3, 3]);
    compare("UNIQUE", () => ["c", ["b", "c"], "a", "b"], ["c", "b", "a"]);
    compare("UNIQUE", () => [[-0, 0, NaN, NaN]], [-0, NaN]);
    compare("SORT", () => [[NaN, 3, null, undefined, -0, 0, "2", false]]);
    for (const name of ["GROUP", "SORT", "UNIQUE"]) {
      compare(name, () => [[{ key: 2, id: "a" }, { key: 1, id: "b" }, { key: 2, id: "c" }],
        (value) => value.key]);
      compare(name, () => [(value) => value]);
      compare(name, () => [[null, undefined, false, 0, "0", "toString", "constructor"]]);
      compare(name, () => [[NaN, NaN, -0, 0], () => NaN]);
    }
    compare("PLUCK", () => [[{ "a.b": 1, a: { b: 2 } }, { a: { b: 3 } }, null], "a.b"],
      [1, undefined, undefined]);
    compare("PLUCK", () => [[{ "a.b": 1, a: { b: 2 } }, { a: { b: 3 } }, null], ["a", "b"]],
      [2, 3, undefined]);
    compare("PLUCK", () => [{ first: { key: 1 }, second: { key: 2 } }, "key"], [1, 2]);
    compare("PLUCK", () => [[{}, undefined, null], "key"], [undefined, undefined, undefined]);
    compare("PLUCK", () => []);
    compare("PLUCK", () => [null, "key"], []);

    for (const name of ["COUNT", "COUNTA", "GROUP", "SORT", "UNIQUE", "PLUCK"]) {
      let makeArgs;
      if (name === "COUNT") {
        makeArgs = () => [[{ valueOf() { throw new Error("conversion failed"); } }]];
      } else if (name === "COUNTA") {
        makeArgs = () => [{ get choice_values() { throw new Error("choice getter"); } }];
      } else if (name === "PLUCK") {
        makeArgs = () => [[{ get key() { throw new Error("property getter"); } }], "key"];
      } else {
        makeArgs = () => [[1, 2], () => { throw new Error("callback failed"); }];
      }
      const legacyResult = normalize(legacy.invoke(name, makeArgs()));
      assert.strictEqual(legacyResult.error.name, "Error");
      assert.deepStrictEqual(normalize(candidate.invoke(name, makeArgs())), legacyResult,
        `${name}: error differential`);
      focusedCount += 1;
    }
    compare("COUNT", () => [[Symbol("not numeric")]]);

    for (const name of ["GROUP", "SORT", "UNIQUE"]) {
      const observations = [legacy, candidate].map((adapter) => {
        const calls = [];
        const input = [3, [1, 3], 2];
        const result = adapter.invoke(name, [input, function(value, index, list) {
          calls.push({ value, index, list: list.slice(), receiver: this === undefined });
          if (index === 0) list[1] = 4;
          return value % 2;
        }]);
        assert.deepStrictEqual(input, [3, [1, 3], 2], `${name}: callback must not mutate source`);
        return normalize({ result, calls });
      });
      assert.deepStrictEqual(observations[1], observations[0], `${name}: callback arguments and mutation`);
      focusedCount += 1;
    }

    for (const name of ["ARRAY", "FLATTEN", "FIRST", "LAST", "PLUCK", "GROUP", "SORT", "UNIQUE"]) {
      for (const adapter of [legacy, candidate]) {
        const item = { key: 1 };
        const input = name === "PLUCK" ? [{ key: item }] : [item];
        const args = name === "PLUCK" ? [input, "key"] : [input];
        const { value, error } = adapter.invoke(name, args);
        assert.strictEqual(error, undefined);
        const observed = name === "GROUP" ? value["[object Object]"][0]
          : name === "FIRST" || name === "LAST" ? value : value[0];
        assert.strictEqual(observed, item, `${name}: preserve element identity`);
        if (Array.isArray(value)) assert.notStrictEqual(value, input, `${name}: fresh output array`);
      }
      focusedCount += 1;
    }

    // These stay legacy but call the collection/conversion globals in the candidate.
    compare("SUM", () => [[1, ["2", 3]]], 6);
    compare("AVERAGE", () => [[1, [2, 3]]], 2);
    compare("CONCATENATE", () => [["a", [1, null, "b"]]], "a1b");
    compare("MEDIAN", () => [[3, [1, 2]]], 2);

    const hybrid = createHybridAdapter();
    const totals = [
      ["AVERAGE", [[true, [null, "2"]]]], ["AVERAGE", [[1, "invalid"]]],
      ["GCD", [12]], ["GCD", [12, 0]], ["GCD", [12, [8, 4]]], ["LCM", [[2, ["3", 4]]]],
      ["MAXA", [[1, "4"]]], ["MINA", [[1, "4"]]], ["MEDIAN", [[1, "4", [3, 2]]]],
      ["MAX", [[1, "invalid"]]], ["MIN", [[]]],
      ["PRODUCT", [[2, 3], 4]], ["PRODUCT", ["2", 3]], ["SUM", [[1, ["2", 3]]]],
      ["SUMSQ", [[1, ["2", 3]]]], ["SUMSQ", [[]]],
      ["FACT", [Infinity]], ["FACTDOUBLE", ["-1"]],
    ];
    for (const [name, args] of totals) {
      assert.deepStrictEqual(normalize(hybrid.invoke(name, args)), normalize(legacy.invoke(name, args)),
        `${name}: production hybrid differential`);
    }

    function factorialCache(channel, name, input) {
      const scope = vm.createContext({ console });
      const file = path.join(root, "dist", channel, "expressions.js");
      vm.runInContext(fs.readFileSync(file, "utf8"), scope, { filename: file, timeout: 10000 });
      const key = `MEMOIZED_${name}`;
      const cache = scope[key];
      assert.ok(Array.isArray(cache));
      const value = scope[name](input + 0.5);
      assert.strictEqual(scope[key], cache, `${name}: preserve exposed cache identity`);
      const populated = normalize(cache);
      cache[input] = 123;
      assert.strictEqual(scope[name](input), 123, `${name}: honor caller changes to the cache`);
      scope.$$runtime.prepare();
      assert.strictEqual(scope[name](input), 123, `${name}: prepare preserves the cache`);
      const replacement = [];
      replacement[input] = 456;
      scope[key] = replacement;
      assert.strictEqual(scope[name](input), 456, `${name}: honor cache replacement`);
      replacement.length = 0;
      assert.strictEqual(scope[name](input), value, `${name}: recompute after clearing`);
      return { value, populated };
    }
    for (const [name, input] of [["FACT", 5], ["FACTDOUBLE", 6]]) {
      assert.deepStrictEqual(factorialCache("hybrid", name, input), factorialCache("legacy", name, input));
    }
    console.log(`Collections checkpoint parity passed: ${baselineCount + matrixCount} corpus and ${focusedCount} focused cases (test-only bundle); ${totals.length} production hybrid totals comparisons and both factorial cache lifecycle checks passed.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
