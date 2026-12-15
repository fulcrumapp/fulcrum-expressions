"use strict";

const assert = require("assert");
const { attachProxy, snapshot, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const variables = require("./variables.json");

const globalKeys = [
  "deviceIdentifier", "deviceModel", "deviceManufacturer", "platform",
  "platformVersion", "application", "applicationVersion", "applicationBuild",
];
const featureKeys = ["recordAltitude", "recordID"];
const expressions = [
  "ALTITUDE()", "APPLICATION()", "APPLICATIONBUILD()", "APPLICATIONVERSION()",
  "APPLICATIONINFO()", "APPLICATIONINFO(null)", "APPLICATIONINFO(' / ')",
  "DEVICEINFO()", "DEVICEINFO(null)", "DEVICEINFO(' / ')", "DEVICEMANUFACTURER()",
  "DEVICEMODEL()", "ISMOBILE()", "PLATFORM()", "PLATFORMINFO()",
  "PLATFORMINFO(null)", "PLATFORMINFO(' / ')", "PLATFORMVERSION()",
  "VERSIONINFO()", "VERSIONINFO(null)", "VERSIONINFO(' / ')",
];

function observeContext(scope, contexts) {
  const proxy = attachProxy(scope);
  return contexts.map(({ globals, feature }) => {
    proxy.send({ name: "globals", globals: snapshot(globalKeys, globals) });
    proxy.send({
      name: "values", values: variables.values.form_values,
      featureVariables: snapshot(featureKeys, feature), customVariables: {},
    });
    proxy.send({ name: "prepare", form: variables.form });
    scope.$$runtime.expressions = expressions.map((expression, index) => ({
      key: String(index), dataName: `candidate${index}`, expression,
    }));
    return normalize(scope.$$evaluate());
  });
}

function observeFalsy(scope) {
  scope.RESETCONFIG();
  scope.CONFIGURE({
    application: false, applicationBuild: 0, applicationVersion: "",
    deviceManufacturer: 0, deviceModel: false, platform: false, platformVersion: 0,
    recordAltitude: "12.5",
  });
  return normalize([
    scope.APPLICATION(), scope.APPLICATIONBUILD(), scope.APPLICATIONVERSION(),
    scope.DEVICEMANUFACTURER(), scope.DEVICEMODEL(), scope.PLATFORM(),
    scope.PLATFORMVERSION(), scope.APPLICATIONINFO(null), scope.DEVICEINFO(null),
    scope.PLATFORMINFO(null), scope.VERSIONINFO(null), scope.ALTITUDE(), scope.ISMOBILE(),
  ]);
}

async function main() {
  await withContextCheckpoint("app-device", "appDeviceCheckpoint", ({ candidate, legacy }) => {
    assert.strictEqual(Object.keys(candidate.__candidate).length, 13);
    Object.keys(candidate.__candidate).forEach((name) => {
      assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
    });

    const contexts = [
      { globals: {}, feature: {} },
      {
        globals: {
          application: "Fulcrum", applicationVersion: "1.2", applicationBuild: "45",
          deviceManufacturer: "Apple", deviceModel: "iPhone", platform: "iOS", platformVersion: "18",
        },
        feature: { recordAltitude: "42.5", recordID: "A" },
      },
      {
        globals: { application: "Chrome", platform: "Web", platformVersion: "12" },
        feature: { recordAltitude: 0, recordID: "B" },
      },
      {
        globals: { application: "Fulcrum", deviceModel: "Pixel", platform: "Android" },
        feature: { recordAltitude: "not-a-number", recordID: "C" },
      },
      { globals: {}, feature: { recordID: "A" } },
    ];
    const expected = observeContext(legacy, contexts);
    const actual = observeContext(candidate, contexts);
    assert.deepStrictEqual(actual, expected, "candidate expression results match complete legacy");
    assert.strictEqual(actual[1][0].value, 42.5);
    assert.strictEqual(actual[1][12].value, true);
    assert.strictEqual(actual[2][0].value, 0);
    assert.strictEqual(actual[2][9].value, "");
    assert.strictEqual(actual[2][12].value, false);
    assert.strictEqual(actual[3][0].value, null);
    assert.strictEqual(actual[3][12].value, true);
    assert.strictEqual(actual[4][1].value, "");
    assert.strictEqual(actual[4][18].value, "");
    assert.deepStrictEqual(observeFalsy(candidate), observeFalsy(legacy), "falsy values and null separators");
    console.log(`App/device parity passed: ${contexts.length} sequential contexts and ${expressions.length} evaluated expressions per context.`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
