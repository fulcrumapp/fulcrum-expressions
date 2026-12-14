# Proposal

## Why

Expressions that read app, device, user and record information must reflect the
current record and organization as the runtime moves to TypeScript. Local
candidate preparation allows parity review without exposing unverified behavior.

## What Changes

- Define separate app/device and user/record parity checkpoints for FLCRM-24564.
- Prepare an isolated app/device candidate using the shared configuration lifecycle.
- Keep user/record functions, including MODE, and all unverified candidates on legacy.
- Require Group 06 acceptance and revision- and channel-bound Fulcrum comparisons
  before activation or advancing live acceptance.

## Capabilities

### New Capabilities

- `expression-context-parity`: App, device, user and record context parity and
  acceptance for expressions across context changes.

### Modified Capabilities

None. Existing release sequencing and legacy fallback requirements remain in force.

## Impact

The expression runtime, isolated TypeScript checkpoints and parity tests are
affected. The Fulcrum web and mobile hosts provide context; deployed behavior,
flag routing and rollout remain unchanged by the isolated checkpoint.
