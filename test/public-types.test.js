"use strict";

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const apiPath = path.join(root, "ts", "api.ts");
const rawPath = path.join(root, "dist", "api.raw.d.ts");
const apiSource = fs.readFileSync(apiPath, "utf8");
assert.ok(
  fs.existsSync(rawPath) && fs.statSync(rawPath).isFile(),
  "Missing dist/api.raw.d.ts; run yarn build:types or yarn build before yarn test:types:check"
);
const rawSource = fs.readFileSync(rawPath, "utf8");
const wrapper = ts.createSourceFile("api.ts", apiSource, ts.ScriptTarget.Latest, true);
assert.deepStrictEqual(wrapper.parseDiagnostics, [], "public API module must parse");
assert.strictEqual(wrapper.statements.length, 1, "public API must export only its declaration string");
const exported = wrapper.statements[0];
assert.ok(ts.isExportAssignment(exported), "public API must have a default export");
assert.notStrictEqual(exported.isExportEquals, true, "public API must not use export =");
assert.ok(ts.isNoSubstitutionTemplateLiteral(exported.expression));
const declarations = exported.expression.text;
const api = ts.createSourceFile("api.d.ts", declarations, ts.ScriptTarget.Latest, true);
assert.deepStrictEqual(api.parseDiagnostics, [], "flattened public declarations must parse");

const functionNames = fs.readdirSync(path.join(root, "ts", "functions"))
  .filter((name) => name.endsWith(".ts") && name !== "index.ts")
  .map((name) => name.slice(0, -3));
const typeNames = fs.readdirSync(path.join(root, "ts", "types"))
  .filter((name) => name.endsWith(".d.ts") && !["globals.d.ts", "node_modules.d.ts"].includes(name))
  .map((name) => name.slice(0, -5));
const expectedModules = [
  ...functionNames.map((name) => `functions/${name}`),
  ...typeNames.map((name) => `types/${name}`),
].sort();
function declaredModuleNames(source) {
  const parsed = ts.createSourceFile("raw.d.ts", source, ts.ScriptTarget.Latest, true);
  assert.deepStrictEqual(parsed.parseDiagnostics, [], "raw declarations must parse");
  return parsed.statements
    .filter((statement) => ts.isModuleDeclaration(statement) && ts.isStringLiteral(statement.name))
    .map((statement) => statement.name.text).sort();
}
assert.deepStrictEqual(
  declaredModuleNames("declare module 'functions/SINGLE' {}\ndeclare module \"functions/DOUBLE\" {}"),
  ["functions/DOUBLE", "functions/SINGLE"],
  "raw module inventory must accept either quote style"
);
const actualModules = declaredModuleNames(rawSource);
assert.deepStrictEqual(
  actualModules,
  expectedModules,
  "raw declaration inventory must contain public function/type modules only"
);
const publicNames = new Set();
api.statements.forEach((statement) => {
  if (ts.isFunctionDeclaration(statement)) publicNames.add(statement.name.text);
  if (ts.isVariableStatement(statement)) {
    statement.declarationList.declarations.forEach((declaration) => {
      publicNames.add(declaration.name.getText(api));
    });
  }
});
functionNames.forEach((name) => {
  assert.ok(publicNames.has(name), `missing public expression declaration: ${name}`);
});
assert.ok(publicNames.has("GETDOCCONTEXT"), "missing GETDOCCONTEXT declaration");
assert.ok(!publicNames.has("RAG"), "legacy RAG declaration must not be exposed");
assert.ok(
  !/\b(prepareRuntime|finishAsync|extendToBeWithinRange|extendContainAllElements|_default)\b/.test(declarations),
  "test helpers and fixture declarations must not leak into the public API"
);

const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "expression-public-types-"));
try {
  const declarationPath = path.join(fixtureRoot, "api.d.ts");
  const consumerPath = path.join(fixtureRoot, "consumer.ts");
  fs.writeFileSync(declarationPath, declarations);
  fs.writeFileSync(consumerPath, [
    "const numericAbsolute: number = ABS(-1);",
    "const stringAbsolute: number = ABS('-1');",
    "const randomValue: number = RAND();",
    "const locale: string = CONFIG().locale;",
    "const invalidAbsolute: string = ABS(-1);",
    "const cleanedBlank: string = CLEAN();",
    "const cleanedNull: string = CLEAN(null);",
    "// @ts-expect-error CLEAN does not accept a number.",
    "CLEAN(12);",
    "const choicesOrNone: string[] | undefined = CHOICEVALUES({});",
    "// @ts-expect-error Missing choices can return undefined.",
    "const requiredChoices: any[] = CHOICEVALUES(null);",
    "const currency: string | undefined = DOLLAR(1234.5, 2, 'EUR', 'fr-FR');",
    "const coercedCurrency: string | undefined = DOLLAR('12.3', '2');",
    "const formatted: string = FORMATNUMBER(12, 'en-US', { style: 'currency', currency: null });",
    "// @ts-expect-error Number format styles must be strings.",
    "FORMATNUMBER(12, 'en-US', { style: 42 });",
    "const dateAdded: Date | undefined = DATEADD('2024-02-29', 1, 'day');",
    "const address: string | undefined = FORMATADDRESS({ locality: 'Paris' }, { lineSeparator: ', ' });",
    "FORMATADDRESS({ locality: 'Paris' });",
    "FORMATADDRESS({ locality: 'Paris' }, ' / ');",
    "FORMATADDRESS({ locality: 'Paris' }, ' / ', ', ');",
    "FORMATADDRESS({ locality: 'Paris' }, undefined, ', ');",
    "// @ts-expect-error Address formatting options cannot be combined with a positional separator.",
    "FORMATADDRESS({ locality: 'Paris' }, { lineSeparator: ' / ' }, ', ');",
    "const point: Point = { type: 'Point', coordinates: [1, 2] };",
    "const geometry: GeoJSONGeometry = point;",
    "const feature: Feature<Point> = GEOMETRYFEATURE(point);",
    "const nullFeature: Feature<null> = GEOMETRYFEATURE(null);",
    "const nullableCollection: FeatureCollection<Point | null> = GEOMETRYFEATURECOLLECTION([nullFeature, feature]);",
    "const buffer: Feature<Polygon | MultiPolygon> | undefined = GEOMETRYBUFFER(point, -1);",
    "// @ts-expect-error An eroded single feature can return undefined.",
    "const requiredBuffer: Feature<Polygon | MultiPolygon> = GEOMETRYBUFFER(point, -1);",
    "const collectionBuffer: FeatureCollection<Polygon | MultiPolygon> = GEOMETRYBUFFER(GEOMETRYFEATURECOLLECTION([feature]), 1);",
    "const finalBearing: number = GEOMETRYBEARING(point, [3, 4], { final: true });",
    "const snapped = GEOMETRYNEARESTPOINTONLINE({ type: 'LineString', coordinates: [] }, point);",
    "const snapIndex: number | undefined = snapped.properties.index;",
    "// @ts-expect-error An empty line can return a snap with no location.",
    "const requiredLocation: number = snapped.properties.location;",
    "const geojson: GeoJSON = feature;",
    "const recordGeometry: GeoJSONGeometry | null | undefined = GEOMETRY();",
    "const landscapeWithoutMedia: boolean = ISLANDSCAPE();",
    "GETDOCCONTEXT({ query: 'soil' }, () => {});",
    "GETDOCCONTEXT({ query: 'soil', schema_version: 'v1' }, () => {});",
    "const citationWithoutPage: RagCitationV1 = { attachment_id: 'a', filename: 'f', page_number: null, chunk_id: 'c' };",
    "// @ts-expect-error page_number remains required.",
    "const citationMissingPage: RagCitationV1 = { attachment_id: 'a', filename: 'f', chunk_id: 'c' };",
    "// @ts-expect-error Unsupported schema versions are rejected.",
    "GETDOCCONTEXT({ query: 'soil', schema_version: 'v2' }, () => {});",
    "",
  ].join("\n"));
  const program = ts.createProgram([declarationPath, consumerPath], {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    types: [],
    target: ts.ScriptTarget.ES2015,
  });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.deepStrictEqual(
    diagnostics.map((diagnostic) => diagnostic.code),
    [2322],
    `generated API consumer must accept valid calls and reject the wrong return type:\n${ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (file) => file,
      getCurrentDirectory: () => root,
      getNewLine: () => "\n",
    })}`
  );
  assert.strictEqual(diagnostics[0].file.fileName, consumerPath);
  assert.strictEqual(diagnostics[0].file.getLineAndCharacterOfPosition(diagnostics[0].start).line, 4);
} finally {
  fs.rmSync(fixtureRoot, { recursive: true, force: true });
}

const regenerate = spawnSync("make", ["types"], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
if (regenerate.error) throw regenerate.error;
assert.strictEqual(regenerate.status, 0, regenerate.stdout + regenerate.stderr);
assert.strictEqual(fs.readFileSync(apiPath, "utf8"), apiSource, "public API must regenerate identically");
assert.strictEqual(fs.readFileSync(rawPath, "utf8"), rawSource, "raw declarations must regenerate identically");
console.log(`Public declarations passed: ${functionNames.length} expression names, ${expectedModules.length} public modules, consumer type checks, no test leakage, identical regeneration.`);
