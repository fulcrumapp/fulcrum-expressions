"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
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
  const root = path.join(__dirname, "..");
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".random-routing-"));
  try {
    execFileSync(process.execPath, [
      require.resolve("typescript/bin/tsc"), "--project", path.join(__dirname, "tsconfig.random-checkpoint.json"),
      "--noEmit", "false", "--outDir", tmp,
    ], { stdio: "inherit" });
    const { createFunctionOverrides } = require(path.join(tmp, "migration/function-overrides"));
    const bridge = { read: () => ({}), configure: () => ({}), reset: () => ({}) };
    const overrides = createFunctionOverrides(bridge, () => [], () => []);
    for (const name of ["RAND", "RANDBETWEEN", "SHUFFLE"]) {
      assert.strictEqual(Object.hasOwn(overrides, name), false, `${name}: standard routing stays legacy`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  await withContextCheckpoint("random", "randomCheckpoint", ({ candidate, legacy }) => {
    for (const scope of [legacy, candidate]) {
      scope.$$runtime.setupValues();
      scope.$$runtime.isCalculation = false;
    }
    for (const name of ["RAND", "RANDBETWEEN", "SHUFFLE"]) {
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

    const hybridPath = path.join(root, "dist/hybrid/expressions.js");
    const hybrid = vm.createContext({ console });
    vm.runInContext(fs.readFileSync(hybridPath, "utf8"), hybrid, { filename: hybridPath, timeout: 10000 });
    hybrid.$$runtime.setupValues();
    hybrid.$$runtime.isCalculation = false;
    for (const [name, args, draws] of [
      ["RAND", [], [0.25]],
      ["RANDBETWEEN", [2, 4], [0]],
      ["SHUFFLE", [[1, 2, 1]], [0.1, 0.9, 0.3]],
    ]) {
      assert.deepStrictEqual(observe(hybrid, name, args, draws), observe(legacy, name, args, draws),
        `${name}: shipped hybrid agrees with legacy`);
    }

    for (const [makeArgs, draws] of [
      [() => [[1, 2, 1, 3]], [0, 0.9, 0.3, 0.7]],
      [() => [[["nested"], ["nested"], 0]], [0.8, 0.1, 0.5]],
      [() => [[], "ignored"], []],
      [() => [["x"], "ignored"], [0]],
      [() => ["abcd"], [0.9, 0.1, 0.5, 0]],
      [() => [{ 0: "a", 2: "c", length: 3 }], [0, 0.5, 0.9]],
      [() => [[, "a", , "b"]], [0.25, 0.75, 0, 0.99]],
      [() => [null], []],
      [() => [], []],
      [() => [42], []],
      [() => [Symbol("value")], []],
    ]) {
      const results = [legacy, candidate].map((scope) => {
        const args = makeArgs();
        const before = normalize(args);
        const result = observe(scope, "SHUFFLE", args, draws);
        assert.deepStrictEqual(normalize(args), before, "SHUFFLE must not mutate input");
        return result;
      });
      assert.deepStrictEqual(results[1], results[0], "SHUFFLE: same-sequence parity");
    }
    const throwingInput = () => ({ get length() { throw new Error("length getter"); } });
    assert.deepStrictEqual(
      observe(candidate, "SHUFFLE", [throwingInput()], []),
      observe(legacy, "SHUFFLE", [throwingInput()], []),
      "SHUFFLE: conversion errors",
    );

    for (const scope of [legacy, candidate]) {
      const nested = ["nested"];
      const object = { id: 1 };
      const input = [nested, object, nested];
      const math = vm.runInContext("Math", scope);
      const random = math.random;
      math.random = () => 0;
      try {
        const result = scope.SHUFFLE(input);
        assert.notStrictEqual(result, input);
        assert.strictEqual(result.filter((item) => item === nested).length, 2);
        assert.strictEqual(result.filter((item) => item === object).length, 1);
        assert.deepStrictEqual(input, [nested, object, nested]);
      } finally {
        math.random = random;
      }
    }
    console.log("Random checkpoint: numeric and shuffle same-sequence parity passed.");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
