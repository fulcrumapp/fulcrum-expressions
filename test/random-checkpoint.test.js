"use strict";

const assert = require("assert");
const vm = require("vm");
const { withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");

function observe(scope, name, args, draws) {
  const math = vm.runInContext("Math", scope);
  const original = math.random;
  let count = 0;
  let exhausted = false;
  math.random = () => {
    if (count >= draws.length) {
      exhausted = true;
      throw new Error("random sequence exhausted");
    }
    return draws[count++];
  };
  try {
    let value;
    let error;
    try {
      value = scope[name](...args);
    } catch (caught) {
      error = caught;
    }
    assert.strictEqual(exhausted, false, `${name}: unexpected random draw`);
    assert.strictEqual(count, draws.length, `${name}: random draw count`);
    return normalize({ value, error });
  } finally {
    math.random = original;
  }
}

async function main() {
  await withContextCheckpoint("random", "randomCheckpoint", ({ candidate, legacy }) => {
    for (const scope of [legacy, candidate]) {
      scope.$$runtime.setupValues();
      scope.$$runtime.isCalculation = false;
    }
    for (const name of ["RAND", "RANDBETWEEN"]) {
      assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name]);
    }
    function compare(name, args, draws, expected) {
      const actual = observe(candidate, name, args, draws);
      assert.deepStrictEqual(actual, observe(legacy, name, args, draws), `${name}: parity`);
      if (arguments.length === 4) {
        assert.deepStrictEqual(actual, normalize({ value: expected, error: undefined }), `${name}: expected`);
      }
    }

    for (const value of [0, Number.EPSILON, 0.25, 0.5, 1 - Number.EPSILON]) {
      compare("RAND", [], [value], value);
      assert.ok(value >= 0 && value < 1);
    }
    compare("RANDBETWEEN", [2, 4], [0], 1);
    compare("RANDBETWEEN", [2, 4], [Number.EPSILON], 2);
    compare("RANDBETWEEN", [2, 4], [1 - Number.EPSILON], 4);
    for (const args of [[-5, -2], [3, 3], [4, 2], [1.5, 3.2], ["2", "4"],
      [null, 1], ["", 1], [undefined, 1], [NaN, 1], [1, Infinity]]) {
      const converted = args.map((value) => isNaN(value) ? NaN : parseFloat(value));
      compare("RANDBETWEEN", args, converted.some(Number.isNaN) ? [] : [0.4]);
    }
    compare("RANDBETWEEN", [], []);
    compare("RANDBETWEEN", [2, 4, "ignored"], [0.5], 3);
    compare("RANDBETWEEN", [Symbol("invalid"), 1], []);
    compare("RANDBETWEEN", [{ valueOf() { throw new Error("invalid bound"); } }, 1], []);
    console.log("Random checkpoint: numeric same-sequence parity passed.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
