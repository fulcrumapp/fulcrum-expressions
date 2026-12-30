"use strict";

const assert = require("assert");
const { withContextCheckpoint } = require("./context-checkpoint-runtime");
const { assertCandidateInstalled, openSession } = require("./host-checkpoint-support");

const helpers = `
  var attempt = function(label, work) {
    try {
      var value = work();
      ALERT(label, value === undefined ? 'undefined' : JSON.stringify(value));
    } catch (error) { ALERT(label, error.message); }
  };
  var open = function(label, extra) {
    var options = { url: 'https://example.com/' + label,
      onMessage: function(message) { ALERT(label, JSON.stringify(message)); if (extra) extra(message); } };
    return OPENEXTENSION(options);
  };
`;

function script(body) {
  return `${helpers} ON('load-record', function() { ${body} });`;
}

const validation = script(`
  attempt('none', function() { return OPENEXTENSION(); });
  attempt('string', function() { return OPENEXTENSION('https://example.com'); });
  attempt('no-url', function() { return OPENEXTENSION({ onMessage: function() {} }); });
  attempt('no-handler', function() { return OPENEXTENSION({ url: 'u' }); });
  attempt('full', function() { return OPENEXTENSION({ url: 'u', title: 0, data: false, width: 10, height: NaN,
    ignored: 1, onMessage: function() {} }); });
  attempt('coerced', function() { return OPENEXTENSION({ url: '', title: null, data: { n: [1] }, width: '10',
    onMessage: function() {} }); });
  attempt('function-options', function() { var options = function() {}; options.url = 'u';
    options.onMessage = function() {}; return OPENEXTENSION(options); });
`);

const sessions = script(`
  open('one');
  open('two');
  open('never-closed');
`);

const lifecycle = script(`
  var failures = 0;
  open('throws', function() { if (++failures === 1) throw new Error('handler failed'); });
  var depth = 0;
  open('reentrant', function(message) {
    if (++depth === 1) $$runtime.functions.extensionMessageHandlers[2](message);
  });
  attempt('unserializable', function() {
    var data = {}; data.self = data;
    return OPENEXTENSION({ url: 'u', data: data, onMessage: function() { ALERT('leaked'); } });
  });
`);

function deliver(session, id, data, close) {
  session.send({ name: "triggerDataEvent", event: { name: "extension-message", id, data, close } });
}

function observeValidation(scope) {
  const session = openSession(scope, validation);
  session.trigger();
  return session.log;
}

function observeSessions(scope) {
  const session = openSession(scope, sessions);
  session.trigger();
  deliver(session, 1, "a");
  deliver(session, 2, "b");
  deliver(session, 99, "unknown");
  deliver(session, 1, "truthy-is-not-close", "true");
  deliver(session, 1, "done", true);
  deliver(session, 1, "duplicate", true);
  deliver(session, 1, "late");
  deliver(session, 2, "still-open");
  return { log: session.log, open: Object.keys(scope.$$runtime.functions.extensionMessageHandlers) };
}

function observeLifecycle(scope) {
  const session = openSession(scope, lifecycle);
  session.trigger();
  deliver(session, 1, "first", true);
  deliver(session, 1, "again", true);
  deliver(session, 2, "reenter", true);
  deliver(session, 3, "after-failed-open");
  return { log: session.log, open: Object.keys(scope.$$runtime.functions.extensionMessageHandlers) };
}

function observeStale(scope) {
  const session = openSession(scope, script("open('first-record');"));
  session.trigger();
  session.prepare(script("open('second-record');"));
  deliver(session, 1, "late", true);
  return session.log;
}

function observeCalculation(scope) {
  const session = openSession(scope, "");
  session.send({
    name: "expressions",
    expressions: [{ key: "k", dataName: "k", expression: "OPENEXTENSION({ url: 'u', onMessage: function() {} })" }],
  });
  session.send({ name: "evaluate" });
  return session.log;
}

async function main() {
  await withContextCheckpoint("host-extension", "hostExtensionCheckpoint", ({ candidate, load }) => {
    assertCandidateInstalled(candidate, ["OPENEXTENSION"]);
    const observed = {};
    for (const [label, observe] of Object.entries({
      validation: observeValidation,
      sessions: observeSessions,
      lifecycle: observeLifecycle,
      stale: observeStale,
      calculation: observeCalculation,
    })) {
      observed[label] = observe(load.legacy());
      assert.deepStrictEqual(observe(load.candidate()), observed[label], `${label} matches legacy`);
    }

    const messages = (log, title) => log.flatMap((reply) => reply.results || [])
      .filter((result) => result.title === title).map((result) => JSON.parse(result.message).data);
    assert.deepStrictEqual(messages(observed.sessions.log, "one"), ["a", "truthy-is-not-close", "done"]);
    assert.deepStrictEqual(messages(observed.sessions.log, "two"), ["b", "still-open"]);
    assert.deepStrictEqual(observed.sessions.open, ["2", "3"]);
    assert.deepStrictEqual(messages(observed.lifecycle.log, "throws"), ["again"], "a throwing handler stays registered");
    assert.deepStrictEqual(messages(observed.lifecycle.log, "reentrant"), ["reenter", "reenter"],
      "reentrant terminal delivery runs twice");
    assert.deepStrictEqual(observed.lifecycle.open, ["3"], "a failed open leaves its handler");
    assert.deepStrictEqual(messages(observed.stale, "first-record"), ["late"], "earlier sessions survive prepare");
    assert.ok(JSON.stringify(observed.calculation).includes("OPENEXTENSION cannot be used in a calculation"));
    console.log("Host extension parity passed: payloads, delivery, closure and calculation. " +
      "Known legacy cleanup gaps reproduced.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
