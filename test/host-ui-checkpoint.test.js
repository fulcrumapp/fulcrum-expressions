"use strict";

const assert = require("assert");
const { withContextCheckpoint } = require("./context-checkpoint-runtime");
const { assertCandidateInstalled, openSession } = require("./host-checkpoint-support");

const names = ["ALERT", "CONFIRM", "MESSAGEBOX", "OPENURL", "PROGRESS", "PROMPT"];

const helpers = `
  var attempt = function(label, work) {
    try { ALERT(label, JSON.stringify(work()) || 'undefined'); } catch (error) { ALERT(label, error.message); }
  };
  var answer = function(label) {
    return function(result) { ALERT(label, result instanceof Error ? result.message : JSON.stringify(result) || 'undefined'); };
  };
`;

function script(body) {
  return `${helpers} ON('load-record', function() { ${body} });`;
}

const effects = script(`
  ALERT('one'); ALERT('title', 'message'); ALERT(0, false); ALERT('', null); ALERT(undefined); ALERT(); ALERT(null, 7);
  PROGRESS('working'); PROGRESS('title', 'message'); PROGRESS(null, 0); PROGRESS(''); PROGRESS();
  OPENURL('https://example.com/a b?q="1"&x=%20'); OPENURL(''); OPENURL(5); OPENURL(null); OPENURL();
  attempt('returns', function() { return [ALERT('x'), PROGRESS(), OPENURL(5), OPENURL('u')]; });
`);

const dialogs = script(`
  CONFIRM('message', answer('confirm'));
  CONFIRM('title', 'message', answer('confirm-titled'));
  CONFIRM(0, '', answer('confirm-falsy'));
  PROMPT('message', answer('prompt'));
  PROMPT(null, 'message', answer('prompt-titled'));
  MESSAGEBOX({ title: 0, message: false, buttons: ['a', null, 1], input: 'yes', placeholder: '', default: 0 }, answer('full'));
  MESSAGEBOX({ buttons: 0, input: 0 }, answer('falsy-buttons'));
  MESSAGEBOX({});
  attempt('no-options', function() { return MESSAGEBOX(); });
  attempt('bad-buttons', function() { return MESSAGEBOX({ buttons: 'x' }); });
  attempt('bad-validate', function() { return MESSAGEBOX({ validate: 1 }); });
  attempt('bad-callback', function() { return MESSAGEBOX({}, 'x'); });
  attempt('confirm-empty', function() { return CONFIRM(); });
  attempt('prompt-empty', function() { return PROMPT(); });
`);

const validation = script(`
  MESSAGEBOX({
    title: 'Name', input: true, buttons: ['Cancel', 'Okay'],
    validate: function(result) { if (result.input !== 'good') return 'Invalid: ' + result.input; }
  }, answer('accepted'));
`);

const unsupported = script(`
  attempt('confirm', function() { return CONFIRM('message', answer('confirm-result')); });
  attempt('prompt', function() { return PROMPT('title', 'message', answer('prompt-result')); });
  attempt('messagebox', function() { return MESSAGEBOX({ message: 'm' }); });
  attempt('validated', function() {
    var tries = 0;
    return MESSAGEBOX({ validate: function() { if (++tries < 2) return 'again'; } }, answer('validated-result'));
  });
`);

function observeEffects(scope) {
  const session = openSession(scope, effects);
  session.trigger();
  return session.log;
}

function observeDialogs(scope) {
  const session = openSession(scope, dialogs);
  session.trigger();
  const ids = session.hostCalls().map((call) => call.argumentList[1]);
  // Deliver out of order, including a cancellation and an empty completion.
  [...ids].reverse().forEach((id, index) => {
    session.finish(id, index === 0 ? [] : [{ value: index % 2 ? "Okay" : "Cancel", input: `reply-${id}` }]);
  });
  session.finish(ids[0], [{ value: "Okay" }]);
  session.finish(999999, []);
  return session.log;
}

function observeValidation(scope) {
  const session = openSession(scope, validation);
  const next = () => session.hostCalls().at(-1).argumentList[1];
  session.trigger();
  session.finish(next(), [{ value: "Okay", input: "bad" }]);
  session.finish(next(), [{ value: "Okay" }]);
  session.finish(next(), [{ value: "Okay", input: "worse" }]);
  session.finish(next(), [{ value: "Okay" }]);
  session.finish(next(), [{ value: "Okay", input: "good" }]);
  return session.log;
}

function observeStale(scope) {
  const session = openSession(scope, script("CONFIRM('message', answer('first-record'));"));
  session.trigger();
  const id = session.hostCalls()[0].argumentList[1];
  session.prepare(script("ALERT('second record');"));
  session.finish(id, [{ value: "Okay" }]);
  return session.log;
}

function observeUnsupported(scope) {
  const session = openSession(scope, unsupported);
  delete scope.$$runtime.$$messageBox;
  session.trigger();
  return session.log;
}

function observeCalculation(scope) {
  const session = openSession(scope, "");
  const calls = [
    "ALERT('a')", "CONFIRM('a', function() {})", "MESSAGEBOX({})", "OPENURL('u')",
    "PROGRESS('a')", "PROMPT('a', function() {})",
  ];
  session.send({
    name: "expressions",
    expressions: calls.map((expression, index) => ({ key: `k${index}`, dataName: `k${index}`, expression })),
  });
  session.send({ name: "evaluate" });
  return session.log;
}

async function main() {
  await withContextCheckpoint("host-ui", "hostUiCheckpoint", ({ candidate, load }) => {
    assertCandidateInstalled(candidate, names);
    const observed = {};
    for (const [label, observe] of Object.entries({
      effects: observeEffects,
      dialogs: observeDialogs,
      validation: observeValidation,
      stale: observeStale,
      unsupported: observeUnsupported,
      calculation: observeCalculation,
    })) {
      observed[label] = observe(load.legacy());
      assert.deepStrictEqual(observe(load.candidate()), observed[label], `${label} matches legacy`);
    }

    const text = (log) => JSON.stringify(log);
    assert.strictEqual(observed.dialogs.filter((message) => message.name === "hostFunction").length, 10);
    assert.strictEqual(observed.dialogs.filter((message) => message.threw).length, 2, "duplicate and unknown IDs throw");
    assert.strictEqual(observed.validation.filter((message) => message.name === "hostFunction").length, 5);
    assert.strictEqual(text(observed.validation).split("accepted").length - 1, 1, "callback runs once");
    assert.ok(text(observed.stale).includes("first-record"), "legacy runs a completion from the earlier form");
    assert.ok(text(observed.unsupported).includes("Not Supported"));
    assert.ok(text(observed.calculation).includes("MESSAGEBOX cannot be used in a calculation"));
    console.log("Host UI parity passed: effects, dialogs, validation, completion, unsupported and calculation.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
