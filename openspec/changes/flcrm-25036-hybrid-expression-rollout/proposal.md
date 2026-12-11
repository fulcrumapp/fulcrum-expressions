# Proposal

## Why

The standard hybrid sandbox currently selects only `PI`, `TRUE`, and `FALSE`; the other migrated groups cannot be exercised through the normal Fulcrum selection path. [FLCRM-25036](https://fulcrumapp.atlassian.net/browse/FLCRM-25036), a child of [FLCRM-23031](https://fulcrumapp.atlassian.net/browse/FLCRM-23031), makes Groups 02–05 available through the existing per-organization flag while keeping a complete legacy rollback.

## What Changes

- Register 91 TypeScript overrides across scalar math, collections and statistics, text, and shared configuration alongside the three existing overrides.
- Keep Group 01 globals and unregistered functions on CoffeeScript. Share configuration state and keep factorial cache globals array-valued.
- Use the existing `expressions-ts-migration` selector for the whole sandbox. Already-enabled organizations receive all four groups after deployment; there is no per-group switch.
- Keep deployment, flag changes, and live Fulcrum acceptance outside this change. A wrong calculation requires flag-off rollback, not automatic startup fallback.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ts-hybrid-rollout`: Register Groups 02–05 together, document feature-flag rollback, and distinguish repository parity gates from live Fulcrum acceptance.

## Impact

Affects the standard Expressions hybrid build, public declarations, migration parity gates, and rollout documentation. Rails retains ownership of flag evaluation and startup fallback. The host context-snapshot fix is a separate dependency for verifying Group 05 record and organization isolation.
