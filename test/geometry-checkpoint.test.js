"use strict";

const assert = require("assert");
const { withContextCheckpoint } = require("./context-checkpoint-runtime");
const { loadMatrix, normalize, run } = require("./contract-runner");
const createRuntimeAdapter = require("./runtime-adapter");
const corpus = require("./contracts/expressions.json");

const point = (coordinates) => ({ type: "Point", coordinates });
const line = (coordinates) => ({ type: "LineString", coordinates });
const feature = (geometry, properties = {}) => ({ type: "Feature", geometry, properties });
const collection = (...features) => ({ type: "FeatureCollection", features });
const square = [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]];
const hole = [[1, 1], [1, 3], [3, 3], [3, 1], [1, 1]];
const polygon = { type: "Polygon", coordinates: [square, hole] };
const path = line([[0, 0], [2, 0], [2, 2]]);
const empty = collection();

function compareShapes(compare) {
  const properties = { label: "test" };
  const options = { id: 0, bbox: [0, 0, 4, 4] };
  compare("GEOMETRYFEATURE", "geometry, properties and bbox aliases", [polygon, properties, options],
    ({ value }, args) => {
      assert.strictEqual(value.geometry, args[0]);
      assert.strictEqual(value.properties, args[1]);
      assert.strictEqual(value.bbox, args[2].bbox);
      assert.strictEqual(value.id, 0);
    });
  compare("GEOMETRYFEATURE", "null geometry and properties", [null, null, { id: "nullable" }]);
  compare("GEOMETRYFEATURE", "legacy permits a missing geometry", []);
  compare("GEOMETRYFEATURE", "null options", [polygon, properties, null]);
  compare("GEOMETRYFEATURECOLLECTION", "array, feature and bbox aliases",
    [[feature(point([1, 2]), properties), feature(null)], options], ({ value }, args) => {
      assert.strictEqual(value.features, args[0]);
      assert.strictEqual(value.features[0], args[0][0]);
      assert.strictEqual(value.bbox, args[1].bbox);
    });
  compare("GEOMETRYFEATURECOLLECTION", "empty features", [[]]);
  compare("GEOMETRYFEATURECOLLECTION", "missing features", []);
  compare("GEOMETRYFEATURECOLLECTION", "null options", [[], null]);

  for (const [name, coordinates, invalid] of [
    ["GEOMETRYPOINT", [1, 2, 3], ["west", 2]],
    ["GEOMETRYLINESTRING", path.coordinates, [[1, 2]]],
    ["GEOMETRYPOLYGON", polygon.coordinates, [[[0, 0], [1, 0], [1, 1], [0, 1]]]],
  ]) {
    compare(name, "coordinates, properties and bbox aliases", [coordinates, properties, options],
      ({ value }, args) => {
        assert.strictEqual(value.geometry.coordinates, args[0]);
        assert.strictEqual(value.properties, args[1]);
        assert.strictEqual(value.bbox, args[2].bbox);
      });
    compare(name, "missing coordinates", []);
    compare(name, "null coordinates", [null]);
    compare(name, "invalid coordinates", [invalid]);
    compare(name, "null options", [coordinates, properties, null]);
  }

  const mixed = { type: "GeometryCollection", geometries: [path, polygon] };
  const multiPoint = { type: "MultiPoint", coordinates: [[0, 0], [4, 4]] };
  const disappearing = feature(point([0, 0]), properties);
  compare("GEOMETRYBUFFER", "point, miles and custom steps", [disappearing, 1, { units: "miles", steps: 4 }],
    ({ value }, args) => assert.strictEqual(value.properties, args[0].properties));
  compare("GEOMETRYBUFFER", "negative point buffer disappears", [disappearing, -1],
    ({ value }) => assert.strictEqual(value, undefined));
  compare("GEOMETRYBUFFER", "line with default units and explicit null options", [path, 1, null]);
  compare("GEOMETRYBUFFER", "polygon hole and zero radius", [polygon, 0]);
  compare("GEOMETRYBUFFER", "multipart buffers", [multiPoint, 1]);
  compare("GEOMETRYBUFFER", "collection skips eroded members", [collection(disappearing, feature(polygon)), -1]);
  compare("GEOMETRYBUFFER", "raw geometry collection", [mixed, 1]);
  compare("GEOMETRYBUFFER", "wrapped geometry collection", [feature(mixed), 1]);
  compare("GEOMETRYBUFFER", "empty collection", [empty, 1]);
  compare("GEOMETRYBUFFER", "missing radius", [polygon]);
  compare("GEOMETRYBUFFER", "missing geometry", []);
  compare("GEOMETRYBUFFER", "invalid units", [polygon, 1, { units: "unknown" }]);
  compare("GEOMETRYBUFFER", "invalid steps", [polygon, 1, { steps: -1 }]);

  compare("GEOMETRYCENTROID", "multiparts and ignored properties option",
    [mixed, { properties }], ({ value }) => assert.deepStrictEqual(normalize(value.properties), {}));
  const nested = { type: "GeometryCollection", geometries: [mixed, multiPoint] };
  compare("GEOMETRYCENTROID", "nested geometry collection", [nested]);
  compare("GEOMETRYCENTROID", "empty collection", [empty]);
  compare("GEOMETRYCENTROID", "missing geometry", []);

  compare("GEOMETRYCONVEX", "default concavity applied to reused options", [mixed, { concavity: 0, properties }],
    ({ value }, args, invoke) => {
      assert.strictEqual(args[1].concavity, Infinity);
      assert.deepStrictEqual(normalize(value.properties), {});
      assert.deepStrictEqual(normalize(invoke().value), normalize(value));
    });
  compare("GEOMETRYCONVEX", "configured concavity", [mixed, { concavity: 1 }]);
  compare("GEOMETRYCONVEX", "nested geometry collection", [nested]);
  compare("GEOMETRYCONVEX", "degenerate hull", [multiPoint], ({ value }) => assert.strictEqual(value, null));
  compare("GEOMETRYCONVEX", "empty collection", [empty]);
  compare("GEOMETRYCONVEX", "missing geometry", []);
  compare("GEOMETRYCONVEX", "null options", [mixed, null]);
}

withContextCheckpoint("geometry", "geometryCheckpoint", ({ legacy, candidate }) => {
  const migrated = Object.keys(candidate.__candidate);
  for (const name of migrated) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name}: candidate not routed`);
  }
  const adapters = [legacy, candidate].map((scope) => createRuntimeAdapter(scope, scope.$$runtime));
  const cases = [corpus, loadMatrix()].flatMap((source) =>
    source.cases.filter(({ function: name }) => migrated.includes(name)));
  assert.deepStrictEqual([...new Set(cases.map(({ function: name }) => name))].sort(), migrated.sort());
  const contractCount = run(...adapters, { cases });
  const focused = new Set();

  function compare(name, label, input, verify = () => {}) {
    const observations = adapters.map((adapter) => {
      const args = structuredClone(input);
      const invoke = () => adapter.invoke(name, args);
      const result = invoke();
      const observation = normalize({ result, args });
      verify(result, args, invoke);
      return observation;
    });
    const id = `${name}: ${label}`;
    assert.deepStrictEqual(observations[1], observations[0], id);
    assert.ok(!focused.has(id), `duplicate focused case: ${id}`);
    focused.add(id);
  }

  compareShapes(compare);
  console.log(`Geometry checkpoint passed: ${migrated.length} candidates, ${contractCount} contract and ${focused.size} focused comparisons.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
