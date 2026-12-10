"use strict";

const functions = require("../functions");
const { createFunctionOverrides } = require("../dist/.migration-build/migration/function-overrides");
const applyFunctionOverrides = require("./apply-function-overrides");

// Capture the original functions before overriding them, so both runtimes use
// the same configuration object and the hybrid never delegates back to itself.
const legacyConfiguration = {
  read: functions.CONFIG,
  configure: functions.CONFIGURE,
  reset: functions.RESETCONFIG,
};
applyFunctionOverrides(functions, createFunctionOverrides(
  legacyConfiguration,
  () => runtime.global.MEMOIZED_FACT,
  () => runtime.global.MEMOIZED_FACTDOUBLE,
));
const runtime = require("../runtime");
module.exports = runtime;
