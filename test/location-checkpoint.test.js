"use strict";

const assert = require("assert");
const { attachProxy, snapshot, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form, values } = require("./variables.json");

const featureKeys = ["featureGeometry", "currentLocation"];
const expressions = ["CURRENTLOCATION()", "GEOMETRY()", "LATITUDE()", "LONGITUDE()"];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({
    name: "expressions",
    expressions: expressions.map((expression, index) => ({
      key: String(index), dataName: `candidate_${index}`, expression,
    })),
  });
  proxy.send({ name: "prepare", form: JSON.parse(JSON.stringify(form)) });

  function evaluate(featureVariables) {
    proxy.send({
      name: "values",
      values: values.form_values,
      featureVariables,
      customVariables: {},
    });
    scope.$$runtime.setupValues();
    scope.$$runtime.isCalculation = false;
    const direct = normalize([
      scope.CURRENTLOCATION(), scope.GEOMETRY(), scope.LATITUDE(), scope.LONGITUDE(),
    ]);
    const evaluated = proxy.send({ name: "evaluate" }).results.map((result) => normalize(result));
    return { direct, evaluated };
  }

  return [
    evaluate({}),
    evaluate(snapshot(featureKeys, {
      featureGeometry: { type: "Point", coordinates: [-82.638, 27.771] },
      currentLocation: {
        latitude: 40.7128, longitude: -74.006, altitude: 10, accuracy: 3,
        course: null, speed: null, timestamp: 1710000000000,
      },
    })),
    evaluate(snapshot(featureKeys, {
      featureGeometry: { type: "Point", coordinates: [151.209, -33.869] },
      currentLocation: {
        latitude: -33.87, longitude: 151.21, altitude: null, accuracy: 5,
        course: 90, speed: 2, timestamp: 1710000001000,
      },
    })),
    evaluate(snapshot(featureKeys, { featureGeometry: null, currentLocation: null })),
  ];
}

withContextCheckpoint("location", "locationCheckpoint", ({ candidate, legacy }) => {
  assert.deepStrictEqual(Object.keys(candidate.__candidate).sort(), [
    "CURRENTLOCATION", "GEOMETRY", "LATITUDE", "LONGITUDE",
  ]);
  for (const name of Object.keys(candidate.__candidate)) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
  }

  const expected = observe(legacy);
  const actual = observe(candidate);
  assert.deepStrictEqual(actual, expected, "record and device location results match complete legacy");
  assert.match(expected[0].evaluated[0].error, /CURRENTLOCATION cannot be used in a calculation/);
  assert.strictEqual(expected[0].direct[0], null);
  assert.deepStrictEqual(expected[0].direct[1], { $type: "undefined" });
  assert.deepStrictEqual(expected[0].direct[2], { $type: "nan" });
  assert.deepStrictEqual(expected[0].direct[3], { $type: "nan" });
  assert.deepStrictEqual(expected[1].direct[1], {
    type: "Point", coordinates: [-82.638, 27.771],
  });
  assert.deepStrictEqual(expected[1].direct[0], {
    latitude: 40.7128, longitude: -74.006, altitude: 10, accuracy: 3,
    course: null, speed: null, timestamp: 1710000000000,
  });
  assert.strictEqual(expected[1].direct[2], 27.771);
  assert.strictEqual(expected[1].direct[3], -82.638);
  assert.strictEqual(expected[2].direct[0].latitude, -33.87);
  assert.deepStrictEqual(expected[2].direct[1], {
    type: "Point", coordinates: [151.209, -33.869],
  });
  assert.strictEqual(expected[2].direct[2], -33.869);
  assert.strictEqual(expected[2].direct[3], 151.209);
  assert.strictEqual(expected[3].direct[0], null);
  assert.strictEqual(expected[3].direct[1], null);
  assert.deepStrictEqual(expected[3].direct[2], { $type: "nan" });
  assert.deepStrictEqual(expected[3].direct[3], { $type: "nan" });
  console.log(`Location parity passed: four functions across ${actual.length} contexts, including expression evaluation.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
