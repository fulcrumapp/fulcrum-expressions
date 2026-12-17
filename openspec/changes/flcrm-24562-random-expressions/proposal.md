# Proposal

## Why

[FLCRM-24562](https://fulcrumapp.atlassian.net/browse/FLCRM-24562) moves random expressions to TypeScript without changing argument handling or what callers can observe about their results.

## What Changes

- After Group 09 passes its Fulcrum checks, adapt the existing `RAND`, `RANDBETWEEN`, and `SHUFFLE` TypeScript implementations to match legacy behavior.
- Compare both implementations with the same deterministic draws, then verify result invariants in an authorized Fulcrum runtime. Keep unverified functions on legacy and preserve the complete legacy fallback.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ts-hybrid-rollout`: Add the prerequisite, parity criteria, and live acceptance evidence required for the random expression batch.

## Impact

The three existing TypeScript expressions, migration gate coverage, and candidate routing are in scope. No other expression, public behavior, or deployment is in scope.
