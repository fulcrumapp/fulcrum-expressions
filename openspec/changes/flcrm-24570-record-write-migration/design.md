# Design

## Context

See the proposal for scope. Legacy `SETVALUE` resolves `FIELD`, checks supported
type and current repeatable scope, converts via `Utils.makeValue`, then appends
one `set-value` result with a field key or original name and JSON-serialized
value. Unresolved names, including system fields, bypass conversion. `SAVE`
appends `{type: 'save'}`. The proxy forwards ordered result arrays; actual
host persistence is outside this repository. TypeScript `SETVALUE` and
`SETGEOMETRY` are empty and `SAVE` has no counterpart. The other setters call
the empty TypeScript setter. The release registry is explicit and currently
does not override these functions.

Group 11 [FLCRM-24565](https://fulcrumapp.atlassian.net/browse/FLCRM-24565)
has not recorded its Fulcrum checks; its
[draft PR](https://github.com/fulcrumapp/fulcrum-expressions/pull/167)
states they have not run. Groups 08 and 09 have local candidates, but their
repository tasks do not record Fulcrum acceptance. These are not evidence of
verified host behavior.

## Goals / Non-Goals

**Goals:** Preserve conversion, effects and persistent data with independently
verifiable, ordered checkpoints and complete fallback.

**Non-Goals:** Change host persistence, add stricter validation, select customer
channels, deploy software, or use production records.

## Decisions

- The user authorized isolated preparation before Group 11's recorded
  Fulcrum checks; acceptance and activation remain blocked. Use
  established Group 08 field and Group 09 geometry behavior, recording gaps
  rather than treating local candidates as verified.
- Compare isolated TypeScript candidates against the complete legacy evaluator,
  including ordered result arrays and errors. Direct helper tests alone cannot
  expose expression context, nested repeatables or host-bound effects.
- Preserve the legacy serialization boundary, including missing, null and
  unsupported inputs; do not normalize system fields or introduce additional
  writes. Inspect host contracts and actual consumer behavior before assuming
  that an emitted result was persisted.
- Prepare `SETVALUE` before the dependent setters, then `SAVE` separately.
  Run `yarn test:migration-gates` for each and record local version, compared
  channels and results. Accept checkpoints in order only after their live checks.
- Keep candidates out of standard overrides until their required acceptance
  is recorded. Complete legacy remains independently available for rollback.
  The existing `ts-hybrid-rollout` spec's broad same-name override requirement
  conflicts with this acceptance gate and the current selective registry; resolve
  that specification conflict before enabling any candidate, not by silently
  changing the existing rollout contract.

## Risks / Trade-offs

- [Host-specific writes or persistence differ] -> Compare actual save/reopen
  behavior with disposable records, including iOS and Android where applicable.
- [Repeated, nested or invalid writes lose data] -> Compare ordered effects,
  error behavior and unchanged sibling fields against legacy, then inspect
  persisted records for extra writes or lost data.
- [Live channel or authorization unavailable] -> Record the gap, leave
  acceptance open and preserve legacy routing; no substitute local test counts
  as application evidence.

## Migration Plan

1. Prepare and locally gate `SETVALUE`, the five system/geometry setters, and
   `SAVE`, in that order, without changing release routing.
2. Establish Group 11 acceptance and verified Groups 08/09 behavior.
3. Perform authorized live save/reopen comparisons and accept each checkpoint
   in order before advancing acceptance.
4. After resolving the rollout-spec conflict and obtaining required acceptance,
   enable verified functions only and verify legacy fallback against the final
   revision. On discrepancies, retain or return to complete legacy.
