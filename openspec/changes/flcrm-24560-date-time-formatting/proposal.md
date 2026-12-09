# Proposal

## Why

[FLCRM-24560](https://fulcrumapp.atlassian.net/browse/FLCRM-24560) moves date, time, and formatting expressions to TypeScript without changing what users see across supported locales and time zones. These functions depend on the shared settings and host behavior, so local parity alone is not enough to switch them over.

## What Changes

- After Group 05 passes its Fulcrum checks, migrate `DATE`, `DATEADD`, `DATEVALUE`, `DAY`, `MONTH`, `TIMEADD`, `TIMEDIFF`, `TIMESTAMP`, and `YEAR` as the first checkpoint.
- After the dates and times checkpoint passes both local and Fulcrum checks, migrate `FIXED`, `FORMATADDRESS`, `FORMATNUMBER`, and `DOLLAR`. Add the missing TypeScript implementation of `DOLLAR`.
- Compare both checkpoints with complete legacy. Record the actual expression version, loaded channel, and observed results before advancing. Leave unverified functions on legacy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ts-hybrid-rollout`: Require date/time and formatting-specific parity and application evidence, in checkpoint order, before selecting their TypeScript overrides.

## Impact

The TypeScript expression bodies, shared configuration, host number formatter, test-only candidates, and parity coverage are in scope. No public signature or intentional output change is planned. Complete legacy and the frozen compatibility entry point remain available; this proposal does not authorize deployment or customer targeting.
