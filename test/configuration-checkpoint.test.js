"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { promisify } = require("util");
const browserify = require("browserify");
const { minify } = require("terser");
const CoffeeScript = require("coffee-script");
const { assertAdapterContracts, loadMatrix, normalize, run } = require("./contract-runner");
const createRuntimeAdapter = require("./runtime-adapter");
const { configureProxy } = require("../script/configure-sandbox-proxy");
const variables = require("./variables.json");

const root = path.join(__dirname, "..");
const trustedOrigin = "https://trusted.example";
const getters = [
  "COUNTRY", "CURRENCYCODE", "CURRENCYSYMBOL", "DECIMALSEPARATOR",
  "GROUPINGSEPARATOR", "GROUPINGSIZE", "LANGUAGE", "LOCALE", "TIMEZONE",
];
const globalKeys = [
  "locale", "language", "timeZone", "decimalSeparator", "groupingSeparator",
  "groupingSize", "currencySymbol", "currencyCode", "country", "deviceIdentifier",
  "deviceModel", "deviceManufacturer", "platform", "platformVersion", "application",
  "applicationVersion", "applicationBuild",
];
const featureKeys = [
  "userEmail", "userFullName", "userRoleName", "recordID", "recordVersion", "recordStatus",
  "recordClientCreatedAt", "recordClientUpdatedAt", "recordSystemCreatedAt",
  "recordSystemUpdatedAt", "recordProject", "recordProjectName", "recordGeometry",
  "recordAltitude", "recordVerticalAccuracy", "recordHorizontalAccuracy",
  "recordCreatedLatitude", "recordCreatedLongitude", "recordCreatedAltitude",
  "recordCreatedAccuracy", "recordUpdatedLatitude", "recordUpdatedLongitude",
  "recordUpdatedAltitude", "recordUpdatedAccuracy", "recordCreatedDuration",
  "recordUpdatedDuration", "recordEditedDuration", "repeatable", "featureID", "featureIndex",
  "featureIsNew", "featureCreatedAt", "featureUpdatedAt", "featureGpsDeviceCapture",
  "featureGeometry", "featureCreatedLatitude", "featureCreatedLongitude",
  "featureCreatedAltitude", "featureCreatedAccuracy", "featureUpdatedLatitude",
  "featureUpdatedLongitude", "featureUpdatedAltitude", "featureUpdatedAccuracy",
  "featureCreatedDuration", "featureUpdatedDuration", "featureEditedDuration", "currentLocation",
];

function loadScope(bundle) {
  const scope = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(bundle, "utf8"), scope, { filename: bundle, timeout: 10000 });
  assert.ok(scope.$$runtime, "runtime must initialize");
  return scope;
}

function attachProxy(scope) {
  const replies = [];
  const parent = {
    postMessage(data, origin) {
      replies.push({ data: JSON.parse(data), origin });
    },
  };
  const window = {
    parent,
    addEventListener(name, handler) {
      assert.strictEqual(name, "message");
      window.onMessage = handler;
    },
  };
  scope.window = window;
  scope.require = (name) => {
    assert.strictEqual(name, "browser-request");
    return () => { throw new Error("Unexpected HTTP request"); };
  };
  const proxy = configureProxy(
    fs.readFileSync(path.join(root, "expressions-proxy.coffee"), "utf8"),
    trustedOrigin,
  );
  vm.runInContext(CoffeeScript.compile(proxy, { bare: true }), scope);

  return {
    replies,
    send(message) {
      window.onMessage({
        isTrusted: true,
        source: parent,
        origin: trustedOrigin,
        data: JSON.stringify(message),
      });
    },
  };
}

function globalsSnapshot(overrides = {}) {
  const defaults = {
    locale: "en_US",
    language: "en-US",
    timeZone: "UTC",
    decimalSeparator: ".",
    groupingSeparator: ",",
    groupingSize: 3,
    currencySymbol: "$",
    currencyCode: "USD",
    country: "US",
  };
  return Object.fromEntries(globalKeys.map((key) => [
    key,
    Object.prototype.hasOwnProperty.call(overrides, key)
      ? overrides[key]
      : Object.prototype.hasOwnProperty.call(defaults, key) ? defaults[key] : null,
  ]));
}

function featureSnapshot(overrides = {}) {
  return Object.fromEntries(featureKeys.map((key) => [
    key,
    Object.prototype.hasOwnProperty.call(overrides, key) ? overrides[key] : null,
  ]));
}

function sendContextSnapshot(proxy, globals, featureVariables, customVariables, values = {}) {
  proxy.send({ name: "globals", globals });
  proxy.send({ name: "values", values, featureVariables, customVariables });
}

function checkProxyContextSnapshots(scope, channel) {
  const proxy = attachProxy(scope);
  sendContextSnapshot(proxy, globalsSnapshot({
    locale: "fr_FR", language: "fr-FR", country: "FR", currencyCode: "EUR",
    currencySymbol: "\u20ac", decimalSeparator: ",", groupingSeparator: " ",
    groupingSize: 4, timeZone: "Europe/Paris", platform: "Web", application: "record A",
  }), featureSnapshot({
    userEmail: "a@example.test", recordID: "A", recordStatus: "open A",
    recordProject: "project A", featureID: "feature A", featureIsNew: true,
    currentLocation: { latitude: 48.8, longitude: 2.3 },
  }), { organizationScope: "organization A" }, variables.values.form_values);
  assert.deepStrictEqual([
    scope.$$runtime.locale, scope.$$runtime.country, scope.$$runtime.recordID,
    scope.$$runtime.recordStatus,
  ], ["fr_FR", "FR", "A", "open A"], `${channel}: snapshot applied before prepare`);
  proxy.send({ name: "prepare", form: variables.form });
  assert.strictEqual(proxy.replies.at(-1).data.name, "prepare", `${channel}: proxy prepare`);
  assert.deepStrictEqual([
    scope.$$runtime.locale, scope.$$runtime.country, scope.$$runtime.recordID,
    scope.$$runtime.recordStatus,
  ], ["fr_FR", "FR", "A", "open A"], `${channel}: prepare preserves context snapshot`);
  scope.$$runtime.setupValues();
  assert.deepStrictEqual([
    scope.LOCALE(), scope.LANGUAGE(), scope.COUNTRY(), scope.CURRENCYCODE(),
    scope.CURRENCYSYMBOL(), scope.DECIMALSEPARATOR(), scope.GROUPINGSEPARATOR(),
    scope.GROUPINGSIZE(), scope.TIMEZONE(), scope.RECORDID(), scope.$$runtime.recordStatus,
  ], ["fr_FR", "fr-FR", "FR", "EUR", "\u20ac", ",", " ", 4,
    "Europe/Paris", "A", "open A"], `${channel}: first full context snapshot`);
  assert.strictEqual(scope.CONFIG().featureIsNew, true, `${channel}: featureIsNew`);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(scope.$$runtime.customVariables)),
    { organizationScope: "organization A" });

  proxy.send({ name: "globals", globals: { locale: "fr_CA" } });
  proxy.send({ name: "values", values: variables.values.form_values, featureVariables: { recordID: "A2" } });
  scope.$$runtime.setupValues();
  assert.deepStrictEqual([
    scope.LOCALE(), scope.COUNTRY(), scope.RECORDID(), scope.$$runtime.recordStatus,
  ], ["fr_CA", "FR", "A2", "open A"], `${channel}: same-context updates remain partial`);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(scope.$$runtime.customVariables)),
    { organizationScope: "organization A" },
    `${channel}: omitted customVariables retain current-context values`);

  sendContextSnapshot(proxy, globalsSnapshot({
    locale: "de_DE", language: "de-DE", country: "DE", application: "record B",
  }), featureSnapshot({ recordID: "B" }), { organizationScope: "organization B" },
    variables.values.form_values);
  scope.$$runtime.setupValues();
  assert.deepStrictEqual([
    scope.LOCALE(), scope.LANGUAGE(), scope.COUNTRY(), scope.CURRENCYCODE(),
    scope.CURRENCYSYMBOL(), scope.DECIMALSEPARATOR(), scope.GROUPINGSEPARATOR(),
    scope.GROUPINGSIZE(), scope.TIMEZONE(), scope.RECORDID(), scope.$$runtime.recordStatus,
    scope.$$runtime.recordProject, scope.$$runtime.featureID,
  ], ["de_DE", "de-DE", "DE", "USD", "$", ".", ",", 3, "UTC", "B",
    null, null, null], `${channel}: next context defaults and clears absent feature state`);
  assert.strictEqual(scope.APPLICATION(), "record B", `${channel}: globals snapshot replaces prior settings`);
  assert.strictEqual(scope.CONFIG().featureIsNew, null, `${channel}: null featureIsNew clears prior true`);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(scope.$$runtime.customVariables)),
    { organizationScope: "organization B" },
    `${channel}: organization context replaces prior custom variables`);

  sendContextSnapshot(proxy, globalsSnapshot({ locale: "en_US", country: null }),
    featureSnapshot({ recordID: "C" }), {}, variables.values.form_values);
  scope.$$runtime.setupValues();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(scope.$$runtime.customVariables)), {},
    `${channel}: empty customVariables clears prior context values`);
  assert.strictEqual(scope.CONFIG().country, null, `${channel}: explicit null country is preserved`);
  assert.strictEqual(scope.COUNTRY(), "US", `${channel}: country getter retains legacy truthy fallback`);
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
  const reset = scope.RESETCONFIG();
  observations.push({ label: "reset identity", changed: scope.CONFIG() !== preReset, returned: reset === scope.CONFIG() });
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
    const hybrid = loadScope(path.join(root, "dist", "hybrid", "expressions.js"));
    checkProxyContextSnapshots(loadScope(path.join(root, "dist", "legacy", "expressions.js")), "legacy");
    checkProxyContextSnapshots(loadScope(path.join(root, "dist", "hybrid", "expressions.js")), "hybrid");
    checkProxyContextSnapshots(loadScope(bundle), "TypeScript candidate");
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
    const hybridApi = { read: hybrid.CONFIG, configure: hybrid.CONFIGURE, reset: hybrid.RESETCONFIG };
    assert.deepStrictEqual(runSequence(hybrid, hybridApi), expected, "production hybrid configuration parity");
    assert.deepStrictEqual(actual.find((item) => item.label === "reset identity"), {
      label: "reset identity", changed: true, returned: true,
    });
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
    console.log(`Configuration parity passed: ${contracts} test-only corpus and matrix cases and ${actual.length} stateful observations on both the test-only candidate and production hybrid.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

checkCheckpoint().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
