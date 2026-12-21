# Proposal

## Why

Calculation results, validation and record mode must remain compatible as the
expression engine migrates to TypeScript. Existing TypeScript bodies are not
proof of parity with the legacy evaluator and its host lifecycle.

## What Changes

- Specify two independently gated checkpoints: calculation results, then
  validation and mode, preserving legacy-visible behavior and errors.
- Exercise candidates through the real hybrid evaluator and application
  calculation and data event flows, including reopen.
- Permit isolated local preparation ahead of Group 10 acceptance as explicitly
  authorized; require predecessor and live acceptance before activation, and
  keep unverified functions on legacy with the complete legacy channel available.

## Capabilities

### New Capabilities

- `expression-result-validation-parity`: calculation result, validation and
  mode behavior and evidence required for safe migration.

### Modified Capabilities

None.

## Impact

The legacy and TypeScript function and runtime bridges, hybrid checkpoint
tests, migration gates, and Fulcrum application acceptance are affected.
No release, deployment, or consumer flag changes are authorized by this plan.
