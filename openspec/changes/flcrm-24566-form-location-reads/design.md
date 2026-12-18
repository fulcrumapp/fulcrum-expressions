# Design

## Context

See `proposal.md` for the migration goal. Existing TypeScript implementations
already cover most requested functions, but `FIELDNAMES`, `GEOMETRY`,
`LATITUDE`, and `LONGITUDE` are placeholders. `FIELDNAMES` and media guards
also differ from legacy in edge cases. The legacy runtime receives record
geometry through `featureGeometry` and device location through the separate
`currentLocation` property.

The existing checkpoint harness compiles isolated candidates, applies them to
the complete CoffeeScript runtime only inside tests, and compares actual
expression evaluation. The production override registry is separate and must
remain unchanged until acceptance.

## Goals / Non-Goals

**Goals:**

- Exercise three bounded candidates: form/field metadata and media shape
  reads, choice/repeatable reads, and record/device location reads.
- Compare each candidate against the complete legacy bundle through expression
  evaluation, including missing and edge-shaped host inputs.
- Preserve complete legacy availability and keep each candidate out of normal
  hybrid releases until migration gates and required Fulcrum acceptance pass.

**Non-Goals:**

- Changing host payloads, the proxy's partial-update semantics, release
  selection, customer targeting, or deployment behavior.
- Inferring Fulcrum acceptance from local parity tests.
- Advancing Group 08 activation before Group 07 Fulcrum acceptance is recorded.

## Decisions

- Keep each cohort in its own checkpoint module and test entry. This makes the
  parity boundary explicit and lets a gate failure identify the cohort; one
  combined override object would obscure which group regressed.
- Reuse the existing test-only runtime adapter and complete legacy bundle
  rather than testing TypeScript functions directly. Direct unit tests would
  not verify form preparation, expression evaluation, or host context wiring.
- Treat record geometry and device location as independent inputs: test
  `featureGeometry` for GEOMETRY/LATITUDE/LONGITUDE and `currentLocation` for
  CURRENTLOCATION. Do not derive either from the other.
- Keep candidate modules outside `migration/function-overrides.ts`; unlike
  previously accepted cohorts, these functions are not authorized for hybrid
  activation while the Group 07 prerequisite is unresolved.
- Match legacy edge semantics instead of broadening validation: unknown field
  type filters, hidden fields, absent choice components, media objects without
  dimensions, and missing geometry are compared directly with legacy.

## Risks / Trade-offs

- [The host may send partial updates] -> Local context snapshots prove function
  parity only; host record replacement and organization transitions still need
  live verification before activation.
- [A host or fixture may omit media dimensions or geometry] -> Include null,
  missing, and present inputs and compare errors as well as values.
- [No live evidence is available for a checkpoint] -> Keep that checkpoint
  unverified and legacy-backed; record version, actual channel, observed
  values/errors, and acceptance only after an authorized Fulcrum run.
- [Group 07 acceptance is unresolved] -> Do not release or activate any
  candidate until that predecessor gate and this checkpoint's own acceptance
  requirements are satisfied.

## Migration Plan

1. Implement and locally compare the form/field cohort, then run
   `yarn test:migration-gates`.
2. Implement and compare the choice/repeatable cohort and rerun the gates.
3. Implement and compare the location cohort, including distinct geometry and
   device-location values, then rerun the gates.
4. For each cohort, perform authorized web and mobile Fulcrum checks on load
   and edit, recording the actual version, channel, inputs and results. Do not
   advance until the cohort is accepted.
5. Only after Group 07 and the relevant cohort acceptance are verified may
   explicitly accepted functions be added to the standard hybrid override.
   Keep the complete legacy bundle available for rollback; if acceptance is
   unavailable or fails, leave affected functions legacy-backed.
