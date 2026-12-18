# Proposal

## Why

Expression authors need form, choice, repeatable and record-location reads to
reflect the active form and record while device location remains a distinct
source. Migrating these functions to TypeScript without matching legacy results
for hidden/unknown fields, media values, nested repeatables and absent context
could change saved expression behavior.

## What Changes

- Add separately testable TypeScript parity checkpoints for form/field reads,
  choice and repeatable reads, and record/device location reads.
- Preserve legacy behavior for unknown and hidden fields, choice `Other`
  values, nested repeatables, media shapes, and missing versus present geometry
  and device location.
- Keep each candidate isolated from standard hybrid overrides until its
  migration gates and required Fulcrum acceptance have passed.
- Preserve the complete legacy runtime as fallback. Group 07 Fulcrum acceptance
  remains a prerequisite to advancing this checkpoint.

## Capabilities

### New Capabilities

- `form-choice-location-parity`: Legacy-compatible reads of form fields,
  choices, repeatable values, record geometry and device location.

### Modified Capabilities

None. Existing hybrid rollout requirements continue to govern gates, acceptance,
activation and fallback.

## Impact

The expression runtime's TypeScript candidates and migration parity tests are
affected. The Fulcrum host supplies form, record, repeatable and device
snapshots; this change does not change host payloads, release selection or
customer targeting.
