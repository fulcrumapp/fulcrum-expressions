"use strict";

const functions = require("../functions");
const { functionOverrides } = require("../dist/.migration-build/migration/function-overrides");
const { setConfigurationBridge } = require("../dist/.migration-build/ts/util/configuration-bridge");
const applyFunctionOverrides = require("./apply-function-overrides");

setConfigurationBridge({
  read: functions.CONFIG,
  configure: functions.CONFIGURE,
  reset: functions.RESETCONFIG,
});
applyFunctionOverrides(functions, functionOverrides);

module.exports = require("../runtime");
