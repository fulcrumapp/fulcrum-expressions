"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { promisify } = require("util");
const browserify = require("browserify");
const { minify } = require("terser");
const createRuntimeAdapter = require("./runtime-adapter");
const { assertAdapterContracts, loadMatrix, normalize, run } = require("./contract-runner");

const root = path.join(__dirname, "..");

function createAdapter(bundle, mode) {
  const scope = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(bundle, "utf8"), scope, { filename: bundle, timeout: 10000 });
  const calls = [];
  if (mode === "host") {
    scope.$$runtime.$$formatNumber = function(value, language, options) {
      calls.push({ value: normalize(value), language, options: normalize(options), bound: this === scope.$$runtime });
      return `host:${String(value)}:${language}`;
    };
  } else if (mode === "no-intl") {
    scope.Intl = undefined;
    scope.Reflect = undefined;
  } else if (mode === "non-callable") {
    scope.$$runtime.$$formatNumber = null;
  }
  return { adapter: createRuntimeAdapter(scope, scope.$$runtime), calls };
}

async function checkCheckpoint() {
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".formatting-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.formatting-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });

    const entry = path.join(tmp, "entry.js");
    const runtimeRequire = (file) => `require(${JSON.stringify(path.join(root, file))})`;
    fs.writeFileSync(entry, `
      const functions = ${runtimeRequire("functions.coffee")};
      const applyFunctionOverrides = ${runtimeRequire("migration/apply-function-overrides.js")};
      const { functionOverrides } = require("./migration/function-overrides");
      const { formattingCheckpoint } = require("./migration/formatting-checkpoint");
      const { CONFIG, RESETCONFIG } = require("./ts/functions/CONFIG");
      const overrides = {};
      for (const [name, implementation] of Object.entries(formattingCheckpoint)) {
        overrides[name] = (...args) => {
          RESETCONFIG();
          Object.assign(CONFIG(), functions.CONFIG());
          return implementation(...args);
        };
      }
      applyFunctionOverrides(functions, functionOverrides);
      applyFunctionOverrides(functions, overrides);
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);
    const legacyBundle = path.join(root, "dist", "legacy", "expressions.js");
    const baseline = createAdapter(legacyBundle, "intl");
    const candidate = createAdapter(bundle, "intl");
    assertAdapterContracts(candidate.adapter);
    const baselineCount = run(baseline.adapter, candidate.adapter);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required");
    const matrixCount = run(baseline.adapter, candidate.adapter, matrix);

    const cases = [
      ["FIXED", () => [1234567.89]], ["FIXED", () => [1234567.89, 0]],
      ["FIXED", () => [-0.5, 2]], ["FIXED", () => [-12345.678, 3]],
      ["FIXED", () => [1234.5, null]], ["FIXED", () => [1234.5, 2, true]],
      ["FIXED", () => ["not a number", 2]], ["FIXED", () => [12.345, 99]],
      ["FORMATADDRESS", () => [{ sub_thoroughfare: "12", thoroughfare: "Main", suite: "2",
        locality: "Paris", admin_area: "IDF", postal_code: "75001", country: "FR" }]],
      ["FORMATADDRESS", () => [{ sub_thoroughfare: "12", thoroughfare: "Main", locality: "Paris" },
        { partSeparator: ", ", lineSeparator: " / " }]],
      ["FORMATADDRESS", () => [{ sub_thoroughfare: "12", thoroughfare: "Main", locality: "Paris" },
        { partSeparator: "", lineSeparator: "" }]],
      ["FORMATADDRESS", () => [{ suite: 0, locality: "A" }]],
      ["FORMATADDRESS", () => [null]], ["FORMATADDRESS", () => [{ country: "" }, null]],
      ["FORMATNUMBER", () => [1234567.89]], ["FORMATNUMBER", () => [NaN, "en-US", {}]],
      ["FORMATNUMBER", () => [null, null, {}]], ["FORMATNUMBER", () => [0.125, "en-US", { style: "percent" }]],
      ["FORMATNUMBER", () => [1234.567, "fr-FR", { style: "currency", currency: "EUR" }]],
      ["FORMATNUMBER", () => [1234.567, null, { style: "currency", currency: null }]],
      ["FORMATNUMBER", () => [1234.567, "en-US", { minimumIntegerDigits: null, useGrouping: false }]],
      ["FORMATNUMBER", () => [12.345, "en-US", { minimumSignificantDigits: 2, maximumSignificantDigits: 3 }]],
      ["FORMATNUMBER", () => [12.345, "en-US", { minimumFractionDigits: -1, maximumFractionDigits: 50 }]],
      ["FORMATNUMBER", () => [12.345, "en-US", { localeMatcher: null }]],
      ["FORMATNUMBER", () => [123.45, "en-US", 3]],
      ["FORMATNUMBER", () => [123.45, "en-US", Object.freeze({ style: "currency", currency: "USD" })]],
      ["FORMATNUMBER", () => [12.345, "bad_locale", { style: "decimal" }]],
      ["DOLLAR", () => []], ["DOLLAR", () => [1234.567]], ["DOLLAR", () => [1234.567, 0, "JPY", "ja-JP"]],
      ["DOLLAR", () => [1234.567, 2, "EUR", "fr-FR"]], ["DOLLAR", () => [null]],
      ["DOLLAR", () => ["bad", null]], ["DOLLAR", () => [-0.5, 3, "USD", "en-US"]],
      ["DOLLAR", () => [1234.5, "invalid", "USD", "en-US"]],
      ["DOLLAR", () => ["1234.5", "3", "USD", "en-US"]],
    ];
    const address = { sub_thoroughfare: "12", thoroughfare: "Main", locality: "Paris" };
    for (const [positional, options, expected] of [
      [[], {}, "12 Main\nParis"],
      [[" / "], { lineSeparator: " / " }, "12 Main / Paris"],
      [[" / ", ", "], { lineSeparator: " / ", partSeparator: ", " }, "12, Main / Paris"],
      [[undefined, ", "], { partSeparator: ", " }, "12, Main\nParis"],
      [["", ""], { lineSeparator: "", partSeparator: "" }, "12MainParis"],
    ]) {
      assert.strictEqual(baseline.adapter.invoke("FORMATADDRESS", [address, options]).value, expected);
      assert.strictEqual(candidate.adapter.invoke("FORMATADDRESS", [address, ...positional]).value, expected);
    }
    const configurations = [
      {},
      { language: "fr-FR", currencyCode: "EUR", decimalSeparator: ",", groupingSeparator: " ", groupingSize: 3 },
      { language: "en-IN", currencyCode: "INR", decimalSeparator: ".", groupingSeparator: ",", groupingSize: 2 },
    ];
    let count = 0;
    for (const mode of ["host", "intl", "no-intl", "non-callable"]) {
      const left = createAdapter(legacyBundle, mode);
      const right = createAdapter(bundle, mode);
      for (const config of configurations) {
        for (const [name, makeArgs] of cases) {
          const legacyArgs = makeArgs();
          const candidateArgs = makeArgs();
          const label = `${mode}/${config.language || "default"}: ${name}(${JSON.stringify(legacyArgs)})`;
          const leftStart = left.calls.length;
          const rightStart = right.calls.length;
          const expected = normalize(left.adapter.invoke(name, legacyArgs, config));
          const actual = normalize(right.adapter.invoke(name, candidateArgs, config));
          assert.deepStrictEqual(actual, expected, label);
          assert.deepStrictEqual(normalize(candidateArgs), normalize(legacyArgs), `${label}: argument effects`);
          assert.deepStrictEqual(right.calls.slice(rightStart), left.calls.slice(leftStart), `${label}: host calls`);
          count += 1;
        }
      }
      const leftOptions = { style: "currency" };
      const rightOptions = { style: "currency" };
      for (const value of [12.34, 56.78]) {
        const leftResult = left.adapter.invoke("FORMATNUMBER", [value, null, leftOptions]);
        const rightResult = right.adapter.invoke("FORMATNUMBER", [value, null, rightOptions]);
        assert.deepStrictEqual(normalize(rightResult), normalize(leftResult), `${mode}: reused options result`);
        assert.deepStrictEqual(normalize(rightOptions), normalize(leftOptions), `${mode}: reused options mutation`);
      }
      function observeSetters(adapter) {
        const writes = [];
        let style = "decimal";
        const options = {
          get style() { return style; },
          set style(value) { writes.push(value); style = value; },
        };
        const result = adapter.invoke("FORMATNUMBER", [12.34, "en-US", options]);
        return { result: normalize(result), writes, options: normalize(options) };
      }
      assert.deepStrictEqual(observeSetters(right.adapter), observeSetters(left.adapter), `${mode}: option setters`);
      assert.deepStrictEqual(right.calls, left.calls, `${mode}: captured host calls`);
    }
    console.log(`Formatting checkpoint parity passed: ${baselineCount + matrixCount} corpus/matrix and ${count} focused comparisons across host, Intl, no-Intl, and non-callable host paths (test-only bundle with synthetic config snapshots).`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
