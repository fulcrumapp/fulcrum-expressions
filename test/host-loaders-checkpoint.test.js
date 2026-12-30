"use strict";

const assert = require("assert");
const { withContextCheckpoint } = require("./context-checkpoint-runtime");
const { assertCandidateInstalled, openSession } = require("./host-checkpoint-support");

const names = ["REQUEST", "LOADFILE", "LOADFORM", "LOADRECORDS"];

const helpers = `
  var attempt = function(label, work) {
    try { ALERT(label, JSON.stringify(work()) || 'undefined'); } catch (error) { ALERT(label, error.message); }
  };
  var answer = function(label, value) {
    return function() {
      var args = Array.prototype.map.call(arguments, function(arg) { return arg instanceof Error ? arg.message : arg; });
      ALERT(label, JSON.stringify(args));
      return value;
    };
  };
`;

function script(body) {
  return `${helpers}
    ON('load-record', function() { ${body} });
    ON('save-record', function() {
      ALERT('variables', JSON.stringify([typeof fromText === 'undefined' ? null : fromText,
        typeof fromJSON === 'undefined' ? null : fromJSON, typeof fromJS === 'undefined' ? null : fromJS,
        typeof replaced === 'undefined' ? null : replaced, typeof failed === 'undefined' ? null : failed]));
    });`;
}

const requests = script(`
  attempt('string', function() { return REQUEST('https://example.com/a b?x=%20&y=%zz&z=é', answer('string')); });
  var full = { url: 'https://example.com/p', method: 'POST', headers: { A: '1' }, followRedirect: 0,
    qs: { b: 2, a: ['x', 'y z'], n: null }, json: { nested: [1, null] } };
  REQUEST(full, answer('full'));
  ALERT('mutated', JSON.stringify(full));
  REQUEST({ url: 'https://example.com/?a=1', qs: { b: 2 }, json: '{"raw":true}', body: 'replaced' }, answer('query'));
  REQUEST({ url: 'https://example.com', json: false, method: 7, headers: 'x', body: 5 }, answer('coerced'));
  REQUEST({ url: 'https://example.com', headers: 9, qs: 'ignored', body: 'text' }, answer('headers'));
  attempt('no-callback', function() { return REQUEST('https://example.com'); });
  attempt('bad-callback', function() { return REQUEST('https://example.com', 'x'); });
  attempt('no-url', function() { return REQUEST({}, answer('never')); });
  attempt('bad-url', function() { return REQUEST({ url: 5 }, answer('never')); });
  attempt('number', function() { return REQUEST(5, answer('never')); });
  attempt('null', function() { return REQUEST(null, answer('never')); });
  attempt('undefined', function() { return REQUEST(undefined, answer('never')); });
`);

const loaders = script(`
  LOADFILE({ name: 'a.txt', variable: 'fromText' }, answer('text'));
  LOADFILE({ name: 'a.json', form_id: 'other', variable: 'fromJSON' }, answer('json', 0));
  LOADFILE({ name: 'a.js', form_name: 'Named', variable: 'fromJS' });
  LOADFILE({ name: 'b.txt', form_id: '', variable: 'replaced' }, answer('replaced', 'from callback'));
  LOADFILE({ name: 'c.json', variable: 'failed' }, answer('failed', 'ignored'));
  attempt('file-options', function() { return LOADFILE(); });
  attempt('file-id-only', function() { return LOADFILE({ id: 'a' }, answer('never')); });
  attempt('file-form-id', function() { return LOADFILE({ name: 'a', form_id: 1 }); });
  attempt('file-form-name', function() { return LOADFILE({ name: 'a', form_name: 1 }); });
  attempt('file-variable', function() { return LOADFILE({ name: 'a', variable: 1 }); });
  attempt('file-callback', function() { return LOADFILE({ name: 'a' }, 'x'); });

  LOADRECORDS({}, answer('records-default'));
  LOADRECORDS({ ids: ['1', 2], form_id: 'f', form_name: 'n', limit: 5, offset: 0,
    order: [['name', 'asc']], where: { operator: 'and', predicates: [] } }, answer('records-full'));
  LOADRECORDS({ ids: 0, form_id: '', limit: 0, order: 'name', where: 'x' });
  attempt('records-options', function() { return LOADRECORDS(); });
  ['ids', 'form_id', 'form_name', 'limit', 'offset', 'order', 'where'].forEach(function(key) {
    var options = {};
    options[key] = key === 'ids' || key === 'order' || key === 'where' ? 5 : true;
    attempt('records-' + key, function() { return LOADRECORDS(options, answer('never')); });
  });
  attempt('records-callback', function() { return LOADRECORDS({}, 'x'); });

  LOADFORM({ id: 'f' }, answer('form-id'));
  LOADFORM({ name: 'n' });
  LOADFORM({ id: 0, name: '' }, answer('form-falsy'));
  attempt('form-options', function() { return LOADFORM(); });
  attempt('form-id-type', function() { return LOADFORM({ id: 1 }); });
  attempt('form-name-type', function() { return LOADFORM({ name: 1 }); });
  attempt('form-callback', function() { return LOADFORM({}, 'x'); });
`);

const nested = script(`
  REQUEST('https://example.com/first', function(error, response, body) {
    ALERT('first', body);
    LOADRECORDS({}, answer('nested'));
  });
  REQUEST('https://example.com/second', answer('second'));
`);

const unsupported = script(`
  attempt('request', function() { return REQUEST('https://example.com', answer('request-result', 'returned')); });
  attempt('file', function() { return LOADFILE({ name: 'a.json', variable: 'failed' }, answer('file-result', 'returned')); });
  attempt('file-default', function() { return LOADFILE({ name: 'a.txt' }); });
  attempt('records', function() { return LOADRECORDS({}, answer('records-result', 'returned')); });
  attempt('form', function() { return LOADFORM({}, answer('form-result', 'returned')); });
`);

function observeRequests(scope) {
  const session = openSession(scope, requests);
  session.trigger();
  const ids = session.hostCalls().map((call) => call.argumentList[1]);
  session.finish(ids[2], [null, { statusCode: 500 }, "failure"]);
  session.finish(ids[0], [null, { statusCode: 200 }, "ok"]);
  session.finish(ids[1], [{ message: "timed out" }, null, null]);
  session.finish(ids[0], [null, {}, "again"]);
  session.finish(999999, []);
  return session.log;
}

function observeLoaders(scope) {
  const session = openSession(scope, loaders);
  session.trigger();
  const calls = session.hostCalls();
  const data = {
    "a.txt": "plain", "a.json": "{\"n\":1}", "a.js": "module.exports = { n: 1 + 1 };",
    "b.txt": "kept", "c.json": "not json",
  };
  [...calls].reverse().forEach((call) => {
    const { name } = JSON.parse(call.argumentList[0]);
    const failure = name === "c.json" || call.functionName !== "loadFile";
    session.finish(call.argumentList[1], failure && call.argumentList[1] % 2
      ? [{ message: "denied" }, null]
      : [null, call.functionName === "loadFile" ? data[name] : { records: [{ id: "r" }] }]);
  });
  session.trigger("save-record");
  return session.log;
}

function observeMalformed(scope) {
  const session = openSession(scope, script(`
    LOADFILE({ name: 'bad.json', variable: 'fromJSON' }, answer('never'));
    LOADFILE({ name: 'bad.js', variable: 'fromJS' }, answer('never'));
  `));
  session.trigger();
  const [json, js] = session.hostCalls().map((call) => call.argumentList[1]);
  session.finish(json, [null, "not json"]);
  session.finish(js, [null, "module.exports = (;"]);
  session.trigger("save-record");
  return session.log;
}

function observeNested(scope) {
  const session = openSession(scope, nested);
  session.trigger();
  const [first, second] = session.hostCalls().map((call) => call.argumentList[1]);
  session.finish(second, [null, {}, "two"]);
  session.finish(first, [null, {}, "one"]);
  session.finish(session.hostCalls().at(-1).argumentList[1], [null, { records: [] }]);
  return session.log;
}

function observeStale(scope) {
  const session = openSession(scope, script("LOADFILE({ name: 'a.txt' }, answer('first-record'));"));
  session.trigger();
  const id = session.hostCalls()[0].argumentList[1];
  session.prepare(script("ALERT('second record');"));
  session.finish(id, [null, "late"]);
  return session.log;
}

function observeUnsupported(scope) {
  const session = openSession(scope, unsupported);
  ["$$httpRequest", "$$loadFile", "$$loadForm", "$$loadRecords"].forEach((hook) => {
    assert.strictEqual(typeof scope.$$runtime[hook], "function");
    delete scope.$$runtime[hook];
  });
  session.trigger();
  session.trigger("save-record");
  return session.log;
}

function observeCalculation(scope) {
  const session = openSession(scope, "");
  const calls = [
    "REQUEST('https://example.com', function() {})", "LOADFILE({ name: 'a' })", "LOADFORM({})", "LOADRECORDS({})",
  ];
  session.send({
    name: "expressions",
    expressions: calls.map((expression, index) => ({ key: `k${index}`, dataName: `k${index}`, expression })),
  });
  session.send({ name: "evaluate" });
  return session.log;
}

// Legacy evaluates reference scripts with a direct eval inside its own module.
function observeModuleScope(scope) {
  const session = openSession(scope, script("LOADFILE({ name: 'scope.js' }, answer('scope'));"));
  session.trigger();
  session.finish(session.hostCalls()[0].argumentList[1], [null, "module.exports = typeof encodeUrl;"]);
  return JSON.stringify(session.log.at(-1).results);
}

async function main() {
  await withContextCheckpoint("host-loaders", "hostLoadersCheckpoint", ({ candidate, load }) => {
    assertCandidateInstalled(candidate, names);
    const observed = {};
    for (const [label, observe] of Object.entries({
      requests: observeRequests,
      loaders: observeLoaders,
      malformed: observeMalformed,
      nested: observeNested,
      stale: observeStale,
      unsupported: observeUnsupported,
      calculation: observeCalculation,
    })) {
      observed[label] = observe(load.legacy());
      assert.deepStrictEqual(observe(load.candidate()), observed[label], `${label} matches legacy`);
    }

    const hostCalls = (log) => log.filter((message) => message.name === "hostFunction");
    const text = (log) => JSON.stringify(log);
    assert.strictEqual(hostCalls(observed.requests).length, 5);
    assert.strictEqual(hostCalls(observed.loaders).length, 11);
    assert.strictEqual(observed.requests.filter((message) => message.threw).length, 2, "duplicate and unknown IDs throw");
    assert.strictEqual(observed.malformed.filter((message) => message.threw).length, 2, "malformed files throw");
    assert.ok(text(observed.stale).includes("first-record"), "legacy runs a completion from the earlier form");
    assert.ok(text(observed.unsupported).includes("Not Supported"));
    assert.ok(text(observed.calculation).includes("REQUEST cannot be used in a calculation"));

    assert.match(observeModuleScope(load.legacy()), /function/);
    assert.match(observeModuleScope(load.candidate()), /undefined/);
    console.log("Host loader parity passed: requests, loaders, completion and unsupported. " +
      "Known difference: reference scripts cannot see legacy module bindings.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
