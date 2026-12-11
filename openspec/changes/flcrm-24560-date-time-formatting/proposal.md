# Proposal

## Why

[FLCRM-24560](https://fulcrumapp.atlassian.net/browse/FLCRM-24560) moves date, time, and formatting expressions to TypeScript without changing what users see across supported locales and time zones. These functions depend on the shared settings and host behavior, so local parity alone is not enough to switch them over.

## What Changes

- Prepare draft hybrid registry wiring for `DATE`, `DATEADD`, `DATEVALUE`, `DAY`, `MONTH`, `TIMEADD`, `TIMEDIFF`, `TIMESTAMP`, `YEAR`, `FIXED`, `FORMATADDRESS`, `FORMATNUMBER`, and `DOLLAR`, including the missing TypeScript implementation of `DOLLAR`.
- Use the existing `expressions-ts-migration` channel selector: flag-on selects hybrid and flag-off selects complete legacy. Add no new flag.
- Intentionally change two formula behaviors in both channels: `FORMATADDRESS` honors positional separators as well as options objects, and `TIMEADD` returns no value for amounts that convert to `NaN`.
- Before release, require accepted Group 05 configuration and Group 04 text behavior, then accept the date/time checkpoint before the formatting checkpoint. Compare both against complete legacy and record the actual expression version, loaded channel, and observed results.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ts-hybrid-rollout`: Prepare date/time and formatting overrides in a draft hybrid while requiring parity and application evidence, in checkpoint order, before release.

## Impact

The TypeScript and CoffeeScript expression bodies, shared configuration, host number formatter, and parity coverage are in scope. The two formula changes preserve the existing TypeScript signatures. Complete legacy and the frozen deployed compatibility entry point remain available; this proposal does not authorize deployment or customer targeting.
