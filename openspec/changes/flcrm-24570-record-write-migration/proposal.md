# Proposal

## Why

[FLCRM-24570](https://fulcrumapp.atlassian.net/browse/FLCRM-24570) moves record editing and saving to TypeScript without changing stored data or producing unintended writes.

## What Changes

- Prepare isolated candidates for `SETVALUE` first, the assignment, location, project, status and geometry setters next, and `SAVE` last as a separate checkpoint. Group 11 Fulcrum acceptance remains a prerequisite for acceptance and activation.
- Compare legacy conversion, errors, repeatable scope, write order and payloads, and run the migration gates for each checkpoint.
- Require authorized disposable-record save and reopen comparisons, recording actual versions, channels and results before advancing acceptance; retain complete legacy and leave unverified functions on legacy.

## Capabilities

### New Capabilities

- `record-write-parity`: Record mutation and save effects, persistence comparisons and checkpoint acceptance.

### Modified Capabilities

None.

## Impact

The legacy and TypeScript expression runtimes, test-only migration candidates and parity gates, and Fulcrum host consumers on applicable web and mobile channels. This change does not authorize deployment or production data writes. Existing `ts-hybrid-rollout` describes same-name overrides broadly; the current explicit registry and this change's acceptance-gated routing retain legacy for unverified implementations.
