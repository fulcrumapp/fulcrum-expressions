"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { promisify } = require("util");
const browserify = require("browserify");
const { minify } = require("terser");
const { assertAdapterContracts, loadMatrix, normalize, run } = require("./contract-runner");
const createRuntimeAdapter = require("./runtime-adapter");
const variables = require("./variables.json");

const root = path.join(__dirname, "..");
const getters = [
  "COUNTRY", "CURRENCYCODE", "CURRENCYSYMBOL", "DECIMALSEPARATOR",
  "GROUPINGSEPARATOR", "GROUPINGSIZE", "LANGUAGE", "LOCALE", "TIMEZONE",
];

function loadScope(bundle) {
  const scope = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(bundle, "utf8"), scope, { filename: bundle, timeout: 10000 });
  assert.ok(scope.$$runtime, "runtime must initialize");
  return scope;
}

function observe(scope, legacy) {
  const read = (name) => {
    try {
      return normalize(scope[name]());
    } catch (error) {
      return normalize(error);
    }
  };
  const config = legacy.read();
  return {
    getters: getters.map(read),
    legacyApplication: read("APPLICATION"),
    legacyPlatform: read("PLATFORM"),
    legacyFixed: normalize(scope.FIXED(12345.6, 1)),
    config: normalize(config),
    sameConfig: scope.CONFIG() === config,
  };
}

function runSequence(scope, legacy) {
  const observations = [];
  function record(label) {
    observations.push({ label, ...observe(scope, legacy) });
  }
  function call(label, fn) {
    try {
      const result = fn();
      observations.push({ label, value: normalize(result) });
    } catch (error) {
      observations.push({ label, error: normalize(error) });
    }
  }

  scope.RESETCONFIG();
  record("initial defaults");
  const before = scope.CONFIG();
  const update = {
    locale: "fr_FR", language: "fr-FR", country: "FR", currencyCode: "EUR",
    currencySymbol: "\u20ac", decimalSeparator: ",", groupingSeparator: " ",
    groupingSize: 4, timeZone: "Europe/Paris", application: "record A", platform: "Web",
  };
  scope.CONFIGURE(update);
  observations.push({ label: "merge identity", same: scope.CONFIG() === before });
  record("candidate update");
  legacy.configure({ locale: "de_DE", application: "legacy update" }, true);
  record("legacy update");
  const replacement = { locale: "ja_JP", country: "JP", application: "record B" };
  const returned = scope.CONFIGURE(replacement, false);
  observations.push({
    label: "replacement identity",
    returned: returned === replacement,
    current: scope.CONFIG() === replacement,
    changed: scope.CONFIG() !== before,
  });
  record("candidate replacement");
  observations.push({ label: "missing previous fields", value: scope.PLATFORM() });
  legacy.configure({ locale: "pt_BR", application: "legacy replacement" }, false);
  record("legacy replacement");
  scope.CONFIGURE({
    country: "", currencyCode: null, currencySymbol: false, decimalSeparator: "",
    groupingSeparator: "", groupingSize: 0, language: "", locale: "", timeZone: "",
  });
  record("falsy getter fallback");
  const preReset = scope.CONFIG();
  scope.RESETCONFIG();
  observations.push({ label: "reset identity", changed: scope.CONFIG() !== preReset });
  record("candidate reset");
  legacy.configure({ locale: "es_ES", application: "old record" }, true);
  legacy.reset();
  record("legacy reset");
  call("undefined replacement", () => scope.CONFIGURE(undefined, false));
  call("getter after undefined replacement", () => scope.COUNTRY());
  scope.RESETCONFIG();

  const runtime = scope.$$runtime;
  runtime.form = variables.form;
  runtime.values = variables.values.form_values;
  runtime.prepare();
  runtime.locale = "fr_FR";
  runtime.country = "FR";
  runtime.application = "record A";
  runtime.recordStatus = "open A";
  runtime.setupValues();
  observations.push({
    label: "runtime record A",
    locale: scope.LOCALE(), country: scope.COUNTRY(), application: scope.APPLICATION(),
    recordStatus: scope.CONFIG().recordStatus, same: scope.CONFIG() === runtime,
  });
  runtime.locale = "de_DE";
  runtime.country = "DE";
  runtime.application = "record B";
  runtime.recordStatus = "open B";
  runtime.setupValues();
  observations.push({
    label: "runtime record B",
    locale: scope.LOCALE(), country: scope.COUNTRY(), application: scope.APPLICATION(),
    recordStatus: scope.CONFIG().recordStatus, same: scope.CONFIG() === runtime,
  });
  runtime.locale = "fr_FR";
  runtime.country = "FR";
  runtime.application = "record A";
  runtime.recordStatus = "edited A";
  runtime.setupValues();
  observations.push({
    label: "runtime reopened A",
    locale: scope.LOCALE(), country: scope.COUNTRY(), application: scope.APPLICATION(),
    recordStatus: scope.CONFIG().recordStatus, same: scope.CONFIG() === runtime,
  });
  return observations;
}

async function checkCheckpoint() {
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".configuration-checkpoint-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"),
      "--project", path.join(__dirname, "tsconfig.configuration-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });
    const standalone = require(path.join(tmp, "ts", "functions", "CONFIG.js"));
    assert.deepStrictEqual(standalone.CONFIG(), standalone.DEFAULTS, "standalone configuration starts with defaults");

    const entry = path.join(tmp, "entry.js");
    const runtimeRequire = (file) => `require(${JSON.stringify(path.join(root, file))})`;
    fs.writeFileSync(entry, `
      const functions = ${runtimeRequire("functions.coffee")};
      const applyFunctionOverrides = ${runtimeRequire("migration/apply-function-overrides.js")};
      const { configurationCheckpoint } = require("./migration/configuration-checkpoint");
      const legacy = { read: functions.CONFIG, configure: functions.CONFIGURE, reset: functions.RESETCONFIG };
      applyFunctionOverrides(functions, configurationCheckpoint(legacy));
      Function("return this")().__legacyConfiguration = legacy;
      module.exports = ${runtimeRequire("runtime.coffee")};
    `);
    const bundler = browserify(entry, { extensions: [".coffee"], transform: ["coffeeify"] });
    const source = await promisify(bundler.bundle.bind(bundler))();
    const { code } = await minify(source.toString(), { compress: false, mangle: true });
    const bundle = path.join(tmp, "expressions.js");
    fs.writeFileSync(bundle, code);

    const candidate = loadScope(bundle);
    const legacy = loadScope(path.join(root, "dist", "legacy", "expressions.js"));
    const candidateAdapter = createRuntimeAdapter(candidate, candidate.$$runtime);
    const legacyAdapter = createRuntimeAdapter(legacy, legacy.$$runtime);
    assertAdapterContracts(candidateAdapter);
    const matrix = loadMatrix();
    assert.ok(matrix, "function matrix required for configuration checkpoint");
    const contracts = run(legacyAdapter, candidateAdapter) + run(legacyAdapter, candidateAdapter, matrix);
    const legacyApi = { read: legacy.CONFIG, configure: legacy.CONFIGURE, reset: legacy.RESETCONFIG };
    const expected = runSequence(legacy, legacyApi);
    const actual = runSequence(candidate, candidate.__legacyConfiguration);
    assert.deepStrictEqual(actual, expected, "stateful configuration parity");
    const fallbacks = actual.find((item) => item.label === "falsy getter fallback");
    assert.deepStrictEqual(fallbacks.getters, ["US", "USD", "$", ".", ",", 3, "en-US", "en_US", "UTC"]);
    assert.deepStrictEqual(actual.find((item) => item.label === "missing previous fields"), {
      label: "missing previous fields", value: "",
    });
    assert.deepStrictEqual(actual.find((item) => item.label === "runtime record B"), {
      label: "runtime record B", locale: "de_DE", country: "DE",
      application: "record B", recordStatus: "open B", same: true,
    });
    assert.deepStrictEqual(actual.find((item) => item.label === "runtime reopened A"), {
      label: "runtime reopened A", locale: "fr_FR", country: "FR",
      application: "record A", recordStatus: "edited A", same: true,
    });
    console.log(`Configuration checkpoint parity passed: ${contracts} corpus and matrix cases and ${actual.length} stateful observations (test-only bundle).`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
