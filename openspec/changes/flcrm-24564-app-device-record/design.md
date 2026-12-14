# Design

## Context

The legacy runtime owns configuration, and setup binds it to the active runtime
object. The Group 05 bridge gives TypeScript functions the same configuration
instead of a second state store. The proxy applies partial updates; clearing
omitted context across records depends on complete host snapshots.

## Goals / Non-Goals

**Goals:** Prepare independent checkpoints and preserve the existing release
and acceptance gates.

**Non-Goals:** Deploying, changing flag selection, asserting mobile host
behavior, or activating unverified functions in this checkpoint.

## Decisions

- Assemble the app/device functions in a test-only candidate and bind the
  shared legacy configuration bridge. A separate TypeScript settings store would
  risk stale state. The production override registry remains unchanged.
- Compare the built complete legacy channel with the candidate through actual
  expression evaluation and sequential simulated context snapshots; a direct
  function-only test would miss runtime setup and proxy wiring.
- Keep user/record work separate. MODE remains legacy until its missing
  TypeScript implementation and behavioral contract are verified.

## Risks / Trade-offs

- [Full snapshots are host-dependent] -> Verify web and mobile producers and
  organization transitions in Fulcrum; partial updates intentionally stay partial.
- [Local parity does not prove a deployed channel] -> Record actual release,
  channel, values and acceptance in each authorized application checkpoint.
- [Early candidate preparation precedes Group 06 acceptance] -> Treat it only
  as local review work; existing release and next-batch acceptance gates remain.

## Migration Plan

After Group 06 and prior prerequisites pass, compare each candidate to complete
legacy in authorized Fulcrum contexts. Enable only verified functions in the
existing hybrid path, retain the complete legacy channel and use the existing
flag-off or unreadable-flag legacy selection for rollback. Recheck each
checkpoint before advancing.
