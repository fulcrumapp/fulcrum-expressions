# Proposal

## Why

[FLCRM-24571](https://fulcrumapp.atlassian.net/browse/FLCRM-24571) moves event handlers, timers and field effects to TypeScript without changing when actions run or leaving them active after a record closes. The existing TypeScript timer and event files do not match legacy behavior, and the migration gates barely exercise these functions.

## What Changes

- Prepare isolated candidates in three checkpoints: `ON` and `OFF`; then `SETTIMEOUT`, `CLEARTIMEOUT`, `SETINTERVAL` and `CLEARINTERVAL` as one unit; then new TypeScript `APPLYFIELDEFFECTS` and `PREVENTDEFAULT`.
- Compare handler order, duplicates, removal, cancellation, repeatable scope, cleanup, initialization and emitted effects against complete legacy.
- Run `yarn test:migration-gates` per checkpoint, then authorized Fulcrum comparisons through close and reopen, recording version, actual channel, inputs, results and fallback.
- Coordinate platform-specific lifecycle, timer and cancel behavior with iOS ([FLCRM-23124](https://fulcrumapp.atlassian.net/browse/FLCRM-23124)) and Android ([FLCRM-23125](https://fulcrumapp.atlassian.net/browse/FLCRM-23125)) before device comparisons.
- Keep complete legacy available and route only accepted functions.

## Capabilities

### New Capabilities

- `event-timer-effect-parity`: Event registration and dispatch, timer scheduling and cancellation, field effects, default cancellation, record-session cleanup and checkpoint acceptance.

### Modified Capabilities

None.

## Impact

The legacy and TypeScript expression runtimes, test-only migration candidates and parity gates, and Fulcrum web, iOS and Android hosts where applicable. Legacy functions that call `ON` or `SETTIMEOUT` internally (script initialization, extension messages, `APPLYFIELDEFFECTS`, `INFERENCE`, `RECOGNIZETEXT`) are affected by routing those names.

Acceptance and activation depend on Group 13 ([FLCRM-24568](https://fulcrumapp.atlassian.net/browse/FLCRM-24568)) passing its Fulcrum checks; [PR #170](https://github.com/fulcrumapp/fulcrum-expressions/pull/170) reports them not run. This change does not authorize implementation beyond isolated candidates, deployment or production data writes.
