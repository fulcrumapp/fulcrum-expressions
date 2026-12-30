"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { attachProxy } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form: baseForm, values } = require("./variables.json");

// Starts a session through the sandbox proxy and records every message it posts.
function openSession(scope, script, { request } = {}) {
  const proxy = attachProxy(scope, request);
  const log = [];
  const send = (message) => {
    try {
      proxy.send(message);
      log.push(...normalize(proxy.replies));
    } catch (error) {
      log.push({ threw: error.name, message: error.message });
    }
    return log.at(-1);
  };
  const prepare = (source) => {
    const form = JSON.parse(JSON.stringify(baseForm));
    form.script = source;
    send({ name: "prepare", form });
    send({ name: "values", values: values.form_values, customVariables: {} });
  };
  prepare(script);
  return {
    log,
    send,
    prepare,
    trigger: (name = "load-record") => send({ name: "triggerDataEvent", event: { name } }),
    finish: (callbackID, callbackArguments) =>
      send({ name: "finishAsyncCallback", callbackID, callbackArguments }),
    hostCalls: () => log.filter((message) => message.name === "hostFunction"),
  };
}

function assertCandidateInstalled(candidate, names) {
  assert.deepStrictEqual(Object.keys(candidate.__candidate).sort(), [...names].sort());
  const registry = fs.readFileSync(path.join(__dirname, "..", "migration", "function-overrides.ts"), "utf8");
  names.forEach((name) => {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
    assert.ok(!registry.includes(`functions/${name}"`), `${name} stays out of the shipping registry`);
  });
}

module.exports = { assertCandidateInstalled, openSession };
