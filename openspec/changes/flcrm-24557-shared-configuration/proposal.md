## Why

TypeScript configuration currently lives separately from the CoffeeScript runtime's configuration, so mixed calls can observe different settings and stale record or organization data. Group 05 must establish a shared lifecycle before later locale-dependent migrations can rely on it.

## What Changes

- Treat CONFIG, CONFIGURE, RESETCONFIG and the nine locale getters as one test-only migration checkpoint with a single shared source of settings.
- Preserve legacy initialization, merging, replacement, reset and fallback behavior across mixed CoffeeScript and TypeScript calls, including record and organization changes.
- Require migration gates and reviewable candidate-versus-legacy Fulcrum evidence before accepting the checkpoint; retain complete legacy and leave unverified functions on legacy.
- Group 04 Fulcrum acceptance remains outstanding; the user authorized beginning this test-only implementation before that prerequisite is met.

## Capabilities

### New Capabilities

- `shared-configuration-migration`: Shared configuration lifecycle, locale getters, parity and application acceptance for the Group 05 checkpoint.

### Modified Capabilities

None.

## Impact

Configuration and getter implementations, the CoffeeScript runtime lifecycle, the isolated migration dependency closure and parity tests are affected. Fulcrum verification requires an independently authorized candidate-enabled environment and legacy comparator; this change does not authorize deployment or production selection changes.
