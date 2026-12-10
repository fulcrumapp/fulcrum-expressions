"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { promisify, types } = require("util");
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

function preciseResult(result) {
  if (types.isDate(result.value)) {
    const time = Date.prototype.getTime.call(result.value);
    return { ...normalize(result), value: Number.isNaN(time) ? "invalid-date" : time };
  }
  return normalize(result);
}

async function checkCheckpoint() {
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".date-time-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.date-time-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });

    const entry = path.join(tmp, "entry.js");
    const runtimeRequire = (file) => `require(${JSON.stringify(path.join(root, file))})`;
    fs.writeFileSync(entry, `
      const functions = ${runtimeRequire("functions.coffee")};
      const applyFunctionOverrides = ${runtimeRequire("migration/apply-function-overrides.js")};
      const { functionOverrides } = require("./migration/function-overrides");
      const { dateTimeCheckpoint } = require("./migration/date-time-checkpoint");
      applyFunctionOverrides(functions, functionOverrides);
      applyFunctionOverrides(functions, dateTimeCheckpoint);
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);

    const candidate = createBundledAdapter(bundle, "Date/time checkpoint");
    const legacy = createBundledLegacyAdapter();
    assertAdapterContracts(candidate);
    const baselineCount = run(legacy, candidate);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required");
    const matrixCount = run(legacy, candidate, matrix);

    const cases = [
      ["DATE", [2024, 2, 29]], ["DATE", [2023, 2, 29]], ["DATE", [2024, 13, 1]],
      ["DATE", ["2024", "02", "29"]], ["DATE", [null, 1, 1]], ["DATE", [2024, 0, 0]],
      ["DATEVALUE", ["2024-02-29"]], ["DATEVALUE", ["2023-02-29"]],
      ["DATEVALUE", ["invalid"]], ["DATEVALUE", ["2024-03-10", "02:30"]],
      ["DATEVALUE", ["2024-11-03T01:30:00-04:00"]], ["DATEVALUE", [null]],
      ["DATEVALUE", [new Date("2024-02-29T15:22:30Z")]],
      ["DATEVALUE", [new Date(NaN)]],
      ["DATEADD", ["2024-02-29", 1]], ["DATEADD", ["2024-03-10", 1]],
      ["DATEADD", ["2024-11-03", 1]], ["DATEADD", ["2024-03-31", -1]],
      ["DATEADD", ["2024-03-10", 1, "day"]], ["DATEADD", ["2024-03-10", 1, "month"]],
      ["DATEADD", ["2024-03-10", 1, "DAY"]], ["DATEADD", ["2024-03-10", 1, ""]],
      ["DATEADD", ["2024-03-10", 1, null]], ["DATEADD", ["invalid", 1]],
      ["DATEADD", ["2024-01-31", 1.9]], ["DATEADD", ["2024-01-31", NaN]],
      ["DAY", ["2024-02-29"]], ["MONTH", ["2024-12-31"]], ["YEAR", ["2024-01-01"]],
      ["DAY", ["invalid"]], ["MONTH", [null]], ["YEAR", [new Date(NaN)]],
      ["TIMEADD", ["23:30", 1]], ["TIMEADD", ["00:30", -90, "minutes"]],
      ["TIMEADD", ["12:30", NaN]], ["TIMEADD", ["aa:bb", 1]], ["TIMEADD", ["24:00", 1]],
      ["TIMEADD", ["12:30", 1, null]],
      ["TIMEDIFF", ["09:00", "09:00"]], ["TIMEDIFF", ["23:30", "00:15", "minutes"]],
      ["TIMEDIFF", ["09:30", "11:00"]], ["TIMEDIFF", ["aa:bb", "11:00"]],
      ["TIMEDIFF", ["12:00", "24:00"]], ["TIMEDIFF", ["09:00", "10:00", null]],
      ["TIMESTAMP", [new Date("2024-02-29T23:59:58Z")]],
      ["TIMESTAMP", [new Date(NaN)]], ["TIMESTAMP", ["not a date"]],
    ];
    const zones = ["UTC", "America/New_York", "America/Los_Angeles", "Europe/Berlin", "Asia/Kolkata"];
    let count = 0;
    for (const zone of zones) {
      process.env.TZ = zone;
      for (const [name, args] of cases) {
        const label = `${zone}: ${name}(${args.map(String).join(", ")})`;
        const before = normalize(args);
        const expected = preciseResult(legacy.invoke(name, args));
        const actual = preciseResult(candidate.invoke(name, args));
        assert.deepStrictEqual(actual, expected, label);
        assert.deepStrictEqual(normalize(args), before, `${label}: input mutation`);
        count += 1;
      }
    }

    process.env.TZ = "America/New_York";
    const dst = candidate.invoke("DATEADD", ["2024-03-10", 1]).value;
    assert.strictEqual(dst.getHours(), 1, "DATEADD preserves legacy 24-hour increments across DST");
    for (const adapter of [legacy, candidate]) {
      const result = adapter.invoke("DATEADD", ["2024-03-10", 1, "month"]);
      assert.ok(Object.hasOwn(result, "value"), "Unsupported DATEADD types do not throw");
      assert.strictEqual(result.value, undefined, "Unsupported DATEADD types return no value");
    }
    assert.strictEqual(candidate.invoke("TIMEDIFF", ["09:00", "09:00"]).value, 24);
    function timestamp(date) {
      const pad = (value) => String(value).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
        + `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }
    for (const adapter of [legacy, candidate]) {
      const before = timestamp(new Date());
      const actual = adapter.invoke("TIMESTAMP", [null]).value;
      const after = timestamp(new Date());
      assert.ok(actual === before || actual === after, "null TIMESTAMP uses the current time");
    }
    console.log(`Date/time checkpoint parity passed: ${baselineCount + matrixCount} corpus/matrix and ${count} focused comparisons across ${zones.join(", ")} (test-only bundle).`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
