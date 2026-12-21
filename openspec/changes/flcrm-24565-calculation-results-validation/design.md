# Design

## Context

The legacy evaluator resets `$$runtime.$$result` for each expression and uses
it, when defined, in preference to the expression's evaluated return value.
Legacy `GETRESULT` and `SETRESULT` use that same slot, while the existing
TypeScript bodies use `result`. Legacy `ONCE` reads `$$currentValue` and
preserves falsy values other than null and undefined; the TypeScript body uses
`currentValue || value`. Legacy `INVALID` interprets two arguments as field
then message, converts them to strings and appends a result. The TypeScript
body differs. `SETMODE` has no TypeScript counterpart.

The runtime's function wrappers restrict `INVALID` in calculations;
`SETMODE` is not in that restriction list. Host and reopen behavior requires
application evidence, not just direct calls.

## Goals / Non-Goals

**Goals:** Compare the same observable lifecycle and effects across isolated
candidate and complete legacy, and avoid activating unverified overrides.

**Non-Goals:** Deploying, changing consumer flag selection, or claiming that
local tests establish live Fulcrum acceptance.

## Decisions

- The user authorized both isolated checkpoints ahead of predecessor and live
  checks. Prepare and validate them locally in order without treating this as
  acceptance. Application acceptance and activation retain all prerequisites.
- Share the evaluator's authoritative result and current-value state rather
  than introducing a separate TypeScript-only store. Compare actual raw and
  formatted evaluator output as well as read-after-write; a TypeScript-only
  round trip could hide a disconnected slot.
- Exercise the real legacy evaluator with candidate overrides, using the
  established isolated checkpoint approach, and compare complete legacy.
  Direct calls alone miss wrappers, state reset and event ordering.
- Keep standard routing unchanged until relevant application acceptance
  legitimately clears the gates. Preserve the independent complete legacy
  channel; registering all existing TypeScript bodies up front is unsafe.

## Risks / Trade-offs

- [Unknown host lifecycle or field snapshots] -> Use verified Group 07 and 08
  values and mode evidence and test actual calculation and data event flows,
  including record reopen; do not infer acceptance from simulated snapshots.
- [Incomplete predecessor evidence] -> Group 10's merged PR states that live
  acceptance was not run. Obtain version, actual channel, comparison results
  and acceptance before application acceptance or activation.
- [Unverified candidate] -> Keep it on legacy and retain the complete legacy
  fallback until all required checks are recorded.

## Migration Plan

Build and test each isolated checkpoint in order; establish prerequisites and
record application results with versions and channels before enabling only
accepted functions via the existing hybrid path. If an application check fails, retain
or return to the complete legacy channel and correct and revalidate before
proceeding. This plan does not authorize deployment.
