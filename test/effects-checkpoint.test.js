"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { promisify } = require("util");
const browserify = require("browserify");
const ts = require("typescript");
const { attachProxy, loadScope, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

const names = ["APPLYFIELDEFFECTS", "PREVENTDEFAULT"];
const field = (type, name) => ({ type, key: `k_${name}`, data_name: name, label: name });
const choice = (type, name) => ({
  ...field(type, name),
  multiple: true,
  choices: [{ label: "A", value: "a" }, { label: "B", value: "b" }],
});
const elements = [
  field("TextField", "title"),
  field("TextField", "note"),
  field("Section", "section"),
  choice("ChoiceField", "pick"),
  choice("ClassificationField", "kind"),
  { ...field("Repeatable", "items"), elements: [field("TextField", "item_name"), field("TextField", "item_note")] },
];

const set = (target, value) => ({ type: "setvalue", field: target, value });
const equals = (target, value) => ({ field: target, operator: "equals", value });
const effect = (name, target, conditions, actions) => ({ event: { name, field: target }, conditions, actions });

const fieldEffects = {
  effects: [
    effect("load-record", undefined, [], [set("note", "always"), set("title", "from effect")]),
    effect("load-record", undefined, [equals("title", "match")], [set("note", "title matched")]),
    effect("change", "title", [equals("title", "match")], [set("note", "matched"), null, { type: "other" }]),
    effect("change", "title", [{ field: "title", operator: "contains", value: "m" }], [set("note", "unsupported")]),
    effect("change", "title", [{ operator: "equals", value: "match" }], [set("note", "no field")]),
    effect("change", "title", [{ field: "title", value: "match" }], [set("note", "no operator")]),
    effect("change", "title", [equals("title", "match"), equals("note", "nope")], [set("note", "not all")]),
    effect("change", "title", undefined, [set("note", "no conditions")]),
    effect("change", "title", [], undefined),
    effect("change", "pick", [equals("pick", ["b", "a"])], [set("note", "choices")]),
    effect("change", "pick", [equals("pick", ["a"])], [set("note", "partial choices")]),
    effect("change", "pick", [equals("pick", "a")], [set("note", "scalar choices")]),
    effect("change", "kind", [equals("kind", ["a"])], [set("note", "classification")]),
    effect("change", "note", [], [set("section", "unsupported target")]),
    effect("change", "note", [], [set("title", "unreachable after error")]),
    effect("edit-repeatable", "items", [null], [set("note", "null condition")]),
    effect("new-repeatable", "items", [], [set("item_name", "new entry")]),
    effect("change", "item_name", [equals("item_name", "go")], [set("item_note", "gone")]),
    null,
    { event: {}, conditions: [], actions: [] },
  ],
};

const script = `
var cancel = function () { SETVALUE('title', String(PREVENTDEFAULT())); };
ON('load-record', function () { SETVALUE('title', 'from script'); });
ON('validate-record', function () { cancel(); cancel(); });
ON('save-record', function () { MESSAGE; });
ON('save-record', cancel);
`;

function attempt(action) {
  try {
    return { value: action() };
  } catch (error) {
    return { error: error.message };
  }
}

function start(scope, form) {
  const proxy = attachProxy(scope);
  const load = () => proxy.send({ name: "prepare", form: { elements, ...form } });
  const values = (next = {}, repeatable = null) => proxy.send({
    name: "values", values: next, customVariables: {}, featureVariables: { repeatable },
  });
  load();
  values();
  return {
    proxy,
    load,
    values,
    fire: (name, target = null) => attempt(
      () => proxy.send({ name: "triggerDataEvent", event: { name, field: target } }).results,
    ),
  };
}

function counts(scope) {
  return Object.fromEntries(Object.entries(scope.$$runtime.events).map(
    ([event, hooks]) => [event, Object.fromEntries(Object.entries(hooks).map(([param, list]) => [param, list.length]))],
  ));
}

const titled = (value) => ({ k_title: value, k_note: "", k_pick: { choice_values: ["a", "b"], other_values: [] },
  k_kind: { choice_values: ["a"], other_values: [] } });

function initialization(host, registrations) {
  const observations = [host.fire("load-record"), host.fire("load-record")];
  for (const value of ["match", "other"]) {
    host.values(titled(value));
    observations.push(host.fire("change", "title"), host.fire("change", "pick"), host.fire("change", "kind"),
      host.fire("change", "note"), host.fire("load-record"));
  }
  observations.push(host.fire("validate-record"), host.fire("save-record"));
  host.values({ k_item_name: "go" }, "k_items");
  observations.push(host.fire("new-repeatable", "items"), host.fire("change", "item_name"),
    host.fire("edit-repeatable", "items"));
  host.values();
  observations.push(host.fire("new-repeatable", "items"), registrations());
  // Preparing again must not add registrations.
  host.load();
  observations.push(host.fire("load-record"), registrations());
  return normalize(observations);
}

function directCalls(scope) {
  const host = start(scope, { script: "" });
  host.fire("noop");
  const valid = { event: { name: "change", field: "title" }, conditions: [], actions: [] };
  const inputs = [
    "", "undefined", "null", "0", "'text'", "{}", "{ effects: 'no' }", "{ effects: {} }", "{ effects: [] }",
    "{ effects: [undefined, null, {}, { event: {} }, { event: { name: '' } }] }",
    "{ effects: new Array(2) }",
    JSON.stringify({ effects: [valid, valid, { event: { name: "load-record" } }] }),
    JSON.stringify({ effects: [valid, { event: { name: "change" } }, valid] }),
    JSON.stringify({ effects: [valid, { event: { name: "change", field: "missing" } }, valid] }),
    JSON.stringify({ effects: [{ event: { name: 5 } }] }),
    JSON.stringify({ effects: [{ event: { name: "click", field: "title" } }] }),
  ];
  const observations = inputs.map((input) => {
    scope.$$runtime.events = {};
    scope.$$runtime.isCalculation = false;
    const outcome = attempt(() => vm.runInContext(`APPLYFIELDEFFECTS(${input})`, scope));
    return [input, outcome, counts(scope)];
  });
  host.proxy.send({ name: "expressions", expressions: [
    { key: "apply", dataName: "apply", expression: "APPLYFIELDEFFECTS({ effects: [] })" },
    { key: "cancel", dataName: "cancel", expression: "PREVENTDEFAULT()" },
  ] });
  observations.push(host.proxy.send({ name: "evaluate" }).results);
  return normalize(observations);
}

const forms = {
  effectsAndScript: { field_effects: fieldEffects, script },
  effectsOnly: { field_effects: fieldEffects },
  malformed: { field_effects: { effects: "no" }, script },
  invalidTarget: {
    field_effects: { effects: [
      effect("load-record", undefined, [], [set("note", "registered before failure")]),
      effect("change", "missing", [], []),
    ] },
    script,
  },
};

function observe(bundle) {
  const observations = { directCalls: directCalls(loadScope(bundle)) };
  for (const [name, form] of Object.entries(forms)) {
    const scope = loadScope(bundle);
    observations[name] = initialization(start(scope, form), () => counts(scope));
  }
  return observations;
}

// Compiles ts/runtime with the normal project options, outside the checkpoint declarations.
async function buildTypeScriptRuntime() {
  const root = path.join(__dirname, "..");
  const project = path.join(root, "ts", "tsconfig.json");
  const { options, fileNames } = ts.getParsedCommandLineOfConfigFile(project, {}, {
    ...ts.sys, onUnRecoverableConfigFileDiagnostic: (diagnostic) => assert.fail(String(diagnostic.messageText)),
  });
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".effects-runtime-"));
  try {
    const declarations = fileNames.filter((file) => file.endsWith(".d.ts"));
    const program = ts.createProgram([path.join(root, "ts", "runtime", "index.ts"), ...declarations],
      { ...options, declaration: false, outDir: tmp, rootDir: path.join(root, "ts") });
    // Other TypeScript files have known errors, so only these two are required to be clean.
    const errors = ts.getPreEmitDiagnostics(program)
      .filter(({ file }) => file && names.includes(path.basename(file.fileName, ".ts")))
      .map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, "\n"));
    assert.deepStrictEqual(errors, [], "field effect functions compile against the normal runtime types");
    assert.strictEqual(program.emit().emitSkipped, false);

    const entry = path.join(tmp, "entry.js");
    fs.writeFileSync(entry, "const Runtime = require('./runtime').default; new Runtime();");
    const bundler = browserify(entry);
    const source = (await promisify(bundler.bundle.bind(bundler))()).toString();
    return () => {
      const scope = vm.createContext({ console: { log() {} } });
      vm.runInContext(source, scope);
      return scope;
    };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// Drives ts/runtime by its own host contract: `form` and `script` are both set by the host.
function startTypeScript(scope, form) {
  const runtime = scope.$$runtime;
  const load = () => {
    runtime.form = { elements, ...form };
    runtime.script = form.script ?? null;
    scope.$$prepare();
  };
  const values = (next = {}, repeatable = null) => {
    runtime.values = next;
    runtime.repeatable = repeatable;
  };
  load();
  values();
  return {
    load,
    values,
    fire: (name, target = null) => attempt(() => {
      runtime.event = { name, field: target };
      // Serialized as a host receives them.
      return JSON.parse(JSON.stringify(scope.$$trigger()));
    }),
  };
}

// The runtimes key their event tables differently, only legacy registers an extension message hook,
// and legacy leaves empty entries behind for events it has looked up.
function registrationCounts(scope) {
  const plain = (key) => (key === "__no_param" ? "null" : key.replace(/^hook_/, ""));
  return Object.fromEntries(Object.entries(counts(scope))
    .map(([event, hooks]) => [plain(event), Object.entries(hooks)
      .filter(([, count]) => count > 0)
      .map(([param, count]) => [plain(param), count])])
    .filter(([event, hooks]) => event !== "extension-message" && hooks.length > 0)
    .map(([event, hooks]) => [event, Object.fromEntries(hooks)]));
}

const calculations = [
  "APPLYFIELDEFFECTS({ effects: [] })",
  "APPLYFIELDEFFECTS({ effects: [{ event: { name: 'load-record' }, conditions: [], actions: [] }] })",
].map((expression, index) => ({ key: `c${index}`, dataName: `calc${index}`, expression }));

function typeScriptRuntimeChecks(scope, legacy) {
  const runtime = scope.$$runtime;
  runtime.form = { elements };
  runtime.script = `
    APPLYFIELDEFFECTS({ effects: [{ event: { name: 'load-record' }, conditions: [],
      actions: [{ type: 'setvalue', field: 'title', value: 'initialized' }] }] });
    ON('load-record', function () { PREVENTDEFAULT(); });
  `;
  scope.$$prepare();
  runtime.expressions = calculations;
  const rejected = normalize(scope.$$evaluate().map(({ error }) => error));

  const host = start(legacy, { script: "" });
  host.fire("noop");
  host.proxy.send({ name: "expressions", expressions: calculations });
  assert.deepStrictEqual(rejected, normalize(host.proxy.send({ name: "evaluate" }).results.map(({ error }) => error)));
  assert.match(rejected[0], /APPLYFIELDEFFECTS cannot be used in a calculation/);

  const fire = () => {
    runtime.event = { name: "load-record" };
    return normalize(scope.$$trigger());
  };
  const initialized = [
    { key: "k_title", value: JSON.stringify("initialized"), type: "set-value" },
    { type: "prevent-default" },
  ];
  // The rejected calculations registered nothing beyond script initialization.
  assert.deepStrictEqual(fire(), initialized);

  vm.runInContext(`APPLYFIELDEFFECTS({ effects: [{ event: { name: 'load-record' },
    conditions: [{ field: 'note', operator: 'equals', value: undefined }],
    actions: [{ type: 'setvalue', field: 'note', value: 'direct' }] }] })`, scope);
  assert.deepStrictEqual(fire(), [...initialized, { key: "k_note", value: JSON.stringify("direct"), type: "set-value" }]);
}

function hookReturnChecks(scope, host) {
  host.fire("noop");
  const run = (source) => vm.runInContext(source, scope);
  const registrations = normalize(run(`
    var duplicate = function () { SETVALUE('title', 'removed'); };
    var late = function () { SETVALUE('title', 'late'); };
    var kept = function () {
      SETVALUE('title', 'kept');
      ON('change', 'title', late);
    };
    var on = [ON('change', 'title', duplicate), ON('change', 'title', duplicate),
      ON('change', 'title', kept), ON('load-record', duplicate)];
    var effects = APPLYFIELDEFFECTS({ effects: [
      { event: { name: 'change', field: 'title' }, conditions: [],
        actions: [{ type: 'setvalue', field: 'title', value: 'effect' }] },
      null,
      { event: { name: 'load-record' }, conditions: [], actions: [] }
    ] });
    var remaining = OFF('change', 'title', duplicate);
    ({ on, effects, remaining, keptFirst: remaining && remaining[0] === kept,
      missingField: OFF('change', 'missing', duplicate),
      emptyTarget: [ON('load-record', '', duplicate), OFF('load-record', '')] });
  `));

  const first = host.fire("change", "title");
  const second = host.fire("change", "title");
  const liveCount = normalize(run("remaining && remaining.length"));
  const cleared = normalize(run(`[
    OFF('change', 'title'),
    OFF('change', 'title'),
    OFF('change', 'missing', null),
    OFF('unregistered-event', 'title')
  ]`));
  const missingTarget = attempt(() => run("OFF('load-record', duplicate)"));
  return { registrations, first, second, liveCount, cleared, missingTarget,
    afterClear: host.fire("change", "title"), formEvent: host.fire("load-record") };
}

withContextCheckpoint("effects", "effectsCheckpoint", async ({ candidate, legacy, bundles }) => {
  const createTypeScriptScope = await buildTypeScriptRuntime();
  typeScriptRuntimeChecks(createTypeScriptScope(), loadScope(bundles.legacy));
  const reference = loadScope(bundles.legacy);
  const typeScript = createTypeScriptScope();
  const expectedHooks = hookReturnChecks(reference, start(reference, {}));
  assert.deepStrictEqual(expectedHooks.registrations, {
    on: [1, 2, 3, 1],
    effects: [4, { $type: "undefined" }, 2],
    remaining: [{ $type: "function" }, { $type: "function" }],
    keptFirst: true,
    missingField: [],
    emptyTarget: [1, true],
  });
  assert.deepStrictEqual(expectedHooks.first.value.map(({ value }) => JSON.parse(value)), ["kept", "effect"]);
  assert.deepStrictEqual(expectedHooks.second.value.map(({ value }) => JSON.parse(value)), ["kept", "effect", "late"]);
  assert.strictEqual(expectedHooks.liveCount, 4);
  assert.deepStrictEqual(expectedHooks.cleared, [true, true, true, true]);
  assert.deepStrictEqual(expectedHooks.missingTarget, { error: "param must be a string" });
  assert.deepStrictEqual(expectedHooks.afterClear, { value: [] });
  assert.deepStrictEqual(expectedHooks.formEvent.value.map(({ value }) => JSON.parse(value)), ["removed"]);
  assert.deepStrictEqual(hookReturnChecks(typeScript, startTypeScript(typeScript, {})), expectedHooks,
    "ON, OFF and APPLYFIELDEFFECTS return the same values in ts/runtime as in legacy");

  for (const [name, form] of Object.entries(forms)) {
    const typeScript = createTypeScriptScope();
    const reference = loadScope(bundles.legacy);
    assert.deepStrictEqual(
      initialization(startTypeScript(typeScript, form), () => registrationCounts(typeScript)),
      initialization(start(reference, form), () => registrationCounts(reference)),
      `${name} initializes in ts/runtime as in legacy`,
    );
  }

  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name]);
  }
  const hybrid = loadScope(path.join(__dirname, "..", "dist", "hybrid", "expressions.js"));
  for (const name of names) {
    assert.strictEqual(String(hybrid.$$runtime.functions[name]), String(legacy.$$runtime.functions[name]),
      `${name} stays on legacy in the hybrid release`);
  }

  const expected = observe(bundles.legacy);
  const actual = observe(bundles.candidate);
  for (const name of Object.keys(expected)) {
    assert.deepStrictEqual(actual[name], expected[name], `${name} matches legacy`);
  }

  // Guard against a vacuous comparison.
  const written = expected.effectsAndScript
    .flatMap((entry) => (Array.isArray(entry.value) ? entry.value : []))
    .map(({ type, value }) => (value === undefined ? type : JSON.parse(value)));
  for (const value of ["always", "from effect", "from script", "matched", "choices", "classification",
    "new entry", "gone", "prevent-default"]) {
    assert.ok(written.includes(value), value);
  }
  for (const value of ["unsupported", "no field", "not all", "partial choices", "unreachable after error"]) {
    assert.ok(!written.includes(value), value);
  }
  // Effects registered at initialization run before script handlers.
  assert.ok(written.indexOf("from effect") < written.indexOf("from script"));
  assert.ok(expected.effectsAndScript.some(({ error }) => /section/.test(error)));
  assert.ok(expected.effectsAndScript.some(({ error }) => /reading 'field'/.test(error)));
  assert.match(expected.invalidTarget[0].error, /missing/);
  console.log(`Field effect parity passed: ${Object.keys(expected).length} direct and initialization scenarios.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
