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

function compareMeasurements(compare) {
  const west = point([0, 0]);
  const east = feature(point([1, 0]), { label: "east" });
  const multiLine = { type: "MultiLineString", coordinates: [path.coordinates, [[4, 0], [4, 4]]] };
  const multiPolygon = { type: "MultiPolygon", coordinates: [polygon.coordinates] };
  const kilometers = { units: "kilometers" };
  const miles = { units: "miles" };
  const invalidUnits = { units: "unknown" };

  compare("GEOMETRYALONG", "zero uses the opening coordinate", [path, 0],
    ({ value }, args) => assert.strictEqual(value.geometry.coordinates, args[0].coordinates[0]));
  compare("GEOMETRYALONG", "interpolate in miles", [feature(path), 10, miles]);
  compare("GEOMETRYALONG", "beyond the end uses the closing coordinate", [path, 1000, miles],
    ({ value }, args) => assert.strictEqual(value.geometry.coordinates, args[0].coordinates.at(-1)));
  compare("GEOMETRYALONG", "negative distance", [path, -1]);
  compare("GEOMETRYALONG", "missing distance", [path]);
  compare("GEOMETRYALONG", "empty line", [line([]), 1]);
  compare("GEOMETRYALONG", "invalid units", [path, 1, invalidUnits]);

  compare("GEOMETRYAREA", "polygon hole in square meters", [polygon]);
  compare("GEOMETRYAREA", "multipart and zero-area features", [collection(feature(multiPolygon), east, feature(path))]);
  compare("GEOMETRYAREA", "empty collection", [empty], ({ value }) => assert.strictEqual(value, 0));
  compare("GEOMETRYAREA", "missing geometry", []);

  compare("GEOMETRYBEARING", "initial due east in degrees", [west, east],
    ({ value }) => assert.strictEqual(value, 90));
  compare("GEOMETRYBEARING", "initial high-latitude bearing", [[-120, 70], [60, 80]]);
  compare("GEOMETRYBEARING", "final high-latitude bearing", [[-120, 70], [60, 80], { final: true }]);
  compare("GEOMETRYBEARING", "null options", [west, east, null]);
  compare("GEOMETRYBEARING", "invalid endpoint", [west, path, { final: true }]);

  for (const options of [undefined, kilometers, miles, { units: "radians" }, null, invalidUnits]) {
    const label = `options ${options?.units ?? String(options)}`;
    compare("GEOMETRYDISTANCE", label, [west, east, options]);
    compare("GEOMETRYLENGTH", label, [collection(feature(multiLine), east), options]);
  }
  compare("GEOMETRYDISTANCE", "no second point", [west]);
  compare("GEOMETRYLENGTH", "raw multi-line", [multiLine, { units: "feet" }]);
  compare("GEOMETRYLENGTH", "nested geometry collection",
    [{ type: "GeometryCollection", geometries: [{ type: "GeometryCollection", geometries: [path] }] }]);
  compare("GEOMETRYLENGTH", "empty collection", [empty], ({ value }) => assert.strictEqual(value, 0));
  compare("GEOMETRYLENGTH", "missing geometry", []);

  const target = [0, 0];
  const points = collection(east, feature(point([-1, 0]), { label: "west" }));
  compare("GEOMETRYNEARESTPOINT", "ties choose the first feature and ignore units", [target, points, invalidUnits],
    ({ value }, args) => {
      assert.strictEqual(value.properties.label, "east");
      assert.strictEqual(value.properties.featureIndex, 0);
      assert.ok(value.properties.distanceToPoint > 100);
      assert.notStrictEqual(value, args[1].features[0]);
      assert.notStrictEqual(value.geometry.coordinates, args[1].features[0].geometry.coordinates);
      assert.notStrictEqual(value.properties, args[1].features[0].properties);
    });
  compare("GEOMETRYNEARESTPOINT", "empty collection", [target, empty]);
  compare("GEOMETRYNEARESTPOINT", "missing collection", [target]);
  compare("GEOMETRYNEARESTPOINT", "missing target", [undefined, points]);

  compare("GEOMETRYNEARESTPOINTONLINE", "snap point to endpoint", [path, target, miles],
    ({ value }, args) => {
      assert.strictEqual(value.geometry.coordinates, args[0].coordinates[0]);
      assert.deepStrictEqual(normalize(value.properties), { dist: 0, index: 0, location: 0 });
    });
  compare("GEOMETRYNEARESTPOINTONLINE", "interior snap on second line in meters", [feature(multiLine), [3.8, 2], { units: "meters" }]);
  compare("GEOMETRYNEARESTPOINTONLINE", "empty line metadata", [line([]), target],
    ({ value }) => assert.deepStrictEqual(Object.keys(value.properties), ["dist"]));
  compare("GEOMETRYNEARESTPOINTONLINE", "missing point", [path]);
  compare("GEOMETRYNEARESTPOINTONLINE", "invalid line", [polygon, target]);
  compare("GEOMETRYNEARESTPOINTONLINE", "invalid units", [path, target, invalidUnits]);
}

function compareSpatial(compare) {
  const second = [[[6, 6], [8, 6], [8, 8], [6, 8], [6, 6]]];
  const multiPolygon = { type: "MultiPolygon", coordinates: [polygon.coordinates, second] };
  const polygonFeature = feature(polygon, { area: "first" });

  for (const [label, coordinates, intersects, within, geometry = polygonFeature] of [
    ["polygon interior", [0.5, 0.5], true, true],
    ["outer ring edge", [0, 2], true, false],
    ["hole interior", [2, 2], false, false],
    ["hole ring edge", [1, 2], true, false],
    ["outside polygon", [5, 5], false, false],
    ["second polygon of a multi-polygon", [7, 7], true, true, multiPolygon],
  ]) {
    compare("GEOMETRYINTERSECTS", label, [point(coordinates), geometry],
      ({ value }) => assert.strictEqual(value, intersects));
    compare("GEOMETRYWITHIN", label, [feature(point(coordinates)), geometry],
      ({ value }) => assert.strictEqual(value, within));
  }

  const multiLine = { type: "MultiLineString", coordinates: [[[5, 5], [6, 6]], [[9, 8], [10, 8]]] };
  compare("GEOMETRYINTERSECTS", "multipart line with one touching vertex", [multiLine, multiPolygon],
    ({ value }) => assert.strictEqual(value, true));
  compare("GEOMETRYINTERSECTS", "line crosses polygon", [line([[-1, 2], [5, 2]]), polygon]);
  compare("GEOMETRYINTERSECTS", "empty geometry collection", [{ type: "GeometryCollection", geometries: [] }, polygon]);
  compare("GEOMETRYINTERSECTS", "missing geometry", [polygon]);
  compare("GEOMETRYINTERSECTS", "null geometry", [feature(null), polygon]);

  compare("GEOMETRYWITHIN", "line ending on polygon boundary", [line([[0.5, 0.5], [4, 0.5]]), polygon]);
  compare("GEOMETRYWITHIN", "point on line endpoint", [point([0, 0]), path],
    ({ value }) => assert.strictEqual(value, false));
  compare("GEOMETRYWITHIN", "point in line interior", [point([1, 0]), path],
    ({ value }) => assert.strictEqual(value, true));
  compare("GEOMETRYWITHIN", "all multi-points covered but only one strictly inside",
    [{ type: "MultiPoint", coordinates: [[0, 0], [0.5, 0.5]] }, polygon]);
  compare("GEOMETRYWITHIN", "unsupported first geometry", [multiLine, polygon],
    ({ error }) => assert.strictEqual(error.message, "feature1 MultiLineString geometry not supported"));
  compare("GEOMETRYWITHIN", "unsupported second geometry", [point([0, 0]), point([0, 1])]);
  compare("GEOMETRYWITHIN", "unsupported raw geometry collection",
    [{ type: "GeometryCollection", geometries: [path] }, polygon]);
  compare("GEOMETRYWITHIN", "missing geometry", [polygon]);
  compare("GEOMETRYWITHIN", "null geometry", [feature(null), polygon]);

  const points = collection(
    feature(point([0.5, 0.5]), null),
    feature(point([2, 2])),
    feature(point([1, 2])),
    feature(point([0, 2])),
    feature(point([7, 7])),
    feature(point([0.5, 0.5]), { region: "existing" }),
    feature(point([0.5, 0.5]), { region: null }),
    feature(point([0.5, 0.5]), { region: undefined })
  );
  const polygons = collection(polygonFeature, feature(multiPolygon, { area: "second" }));
  compare("GEOMETRYTAG", "holes, boundaries, multipart polygons and precedence",
    [points, polygons, "area", "region"], ({ value }, args) => {
      assert.deepStrictEqual(Array.from(value.features, (item) => item.properties.region),
        ["first", undefined, "first", "first", "second", "existing", null, "first"]);
      assert.strictEqual(args[0].features[0].properties, null);
      assert.notStrictEqual(value.features[0].geometry.coordinates, args[0].features[0].geometry.coordinates);
    });
  compare("GEOMETRYTAG", "missing source field lets later polygon supply the tag",
    [points, collection(feature(polygon), ...polygons.features), "area", "region"],
    ({ value }) => assert.strictEqual(value.features[0].properties.region, "first"));
  compare("GEOMETRYTAG", "empty polygon collection", [points, empty, "area", "region"]);
  compare("GEOMETRYTAG", "empty point collection", [empty, polygons, "area", "region"]);
  compare("GEOMETRYTAG", "missing polygon collection", [points]);
  compare("GEOMETRYTAG", "invalid point feature", [collection(feature(null)), polygons, "area", "region"]);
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
  compareMeasurements(compare);
  compareSpatial(compare);
  console.log(`Geometry checkpoint passed: ${migrated.length} candidates, ${contractCount} contract and ${focused.size} focused comparisons.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
