## Why

Conversion and simple decision functions can move incrementally to TypeScript
while preserving the behavior of existing expressions. Each checkpoint must
be accepted in the real application before the next one begins.

## What Changes

- Implement NUM, NUMS, N, T, TYPEOF, and EXISTS as the first checkpoint in a
  test-only bundle. Confirm deployed PI, TRUE, and FALSE acceptance before
  enabling any of them in the release build.
- Subsequently migrate ISBLANK, ISERR, ISERROR, ISLOGICAL, ISNAN,
  ISNONTEXT, ISNUMBER, ISTEXT, AND, COALESCE, ERROR, EXACT, IF, IFERROR,
  NOT, and OR, in checkpoints gated by application acceptance.
- Compare against legacy for missing values, numeric strings, zero and false,
  arrays, and errors, including AND with no arguments.
- Record each release identity, actual selected channel, and application
  comparisons in form preview and record editor before advancing.
- Preserve the complete legacy runtime and leave unverified functions on legacy.

## Capabilities

### New Capabilities

- `conversion-logic-migration`: Parity and acceptance requirements for this
  bounded set of expression functions.

### Modified Capabilities

None.

## Impact

The hybrid override set, its strict TypeScript dependency closure, and parity
contracts will change. App acceptance requires a separately deployed runtime
and Rails consumer; this change does not authorize deployment, flag changes,
or removal of legacy.
