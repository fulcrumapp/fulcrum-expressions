"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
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
  return { adapter: createRuntimeAdapter(scope, scope.$$runtime), calls, scope };
}

async function checkCheckpoint() {
    const bundle = path.join(root, "dist", "hybrid", "expressions.js");
    const legacyBundle = path.join(root, "dist", "legacy", "expressions.js");
    const baseline = createAdapter(legacyBundle, "intl");
    const candidate = createAdapter(bundle, "intl");
    assertAdapterContracts(candidate.adapter);
    for (const channel of [baseline, candidate]) {
      const address = { sub_thoroughfare: "12", thoroughfare: "Main", locality: "Paris" };
      for (const [args, expected] of [
        [[], "12 Main\nParis"],
        [[{ lineSeparator: " / ", partSeparator: ", " }], "12, Main / Paris"],
        [[" / "], "12 Main / Paris"],
        [[" / ", ", "], "12, Main / Paris"],
        [[undefined, ", "], "12, Main\nParis"],
        [["", ""], "12MainParis"],
        [[{ lineSeparator: null, partSeparator: null }], "12 Main\nParis"],
      ]) {
        assert.strictEqual(channel.adapter.invoke("FORMATADDRESS", [address, ...args]).value,
          expected, `FORMATADDRESS separator arguments: ${JSON.stringify(args)}`);
      }
    }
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
      ["FORMATADDRESS", () => [{ thoroughfare: "Main", locality: "Paris" }, " / ", ", "]],
      ["FORMATADDRESS", () => [{ thoroughfare: "Main", locality: "Paris" }, undefined, ", "]],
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

      function observeLifecycle(channel) {
        const { scope } = channel;
        const observations = [];
        function record(label) {
          const options = { style: "currency" };
          observations.push(normalize({
            label,
            fixed: scope.FIXED(12345.6, 1),
            dollar: scope.DOLLAR(1234.5),
            number: scope.FORMATNUMBER(1234.5, null, options),
            options,
          }));
        }
        scope.RESETCONFIG();
        record("defaults");
        scope.CONFIGURE({ language: "fr-FR", currencyCode: "EUR", decimalSeparator: ",",
          groupingSeparator: " ", groupingSize: 3 });
        record("record A");
        scope.CONFIGURE({ language: "ja-JP", currencyCode: "JPY", decimalSeparator: ".",
          groupingSeparator: ",", groupingSize: 3 }, false);
        record("record B replacement");
        scope.CONFIGURE({ language: "en-IN", currencyCode: "INR", groupingSize: 2 });
        record("record B update");
        scope.RESETCONFIG();
        record("reset");
        return observations;
      }
      const leftCalls = left.calls.length;
      const rightCalls = right.calls.length;
      assert.deepStrictEqual(observeLifecycle(right), observeLifecycle(left), `${mode}: configuration lifecycle`);
      assert.deepStrictEqual(right.calls.slice(rightCalls), left.calls.slice(leftCalls), `${mode}: lifecycle host calls`);
    }
    console.log(`Formatting parity passed: ${baselineCount + matrixCount} corpus/matrix and ${count} focused comparisons across host, Intl, no-Intl, and non-callable host paths (built hybrid versus legacy).`);
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
