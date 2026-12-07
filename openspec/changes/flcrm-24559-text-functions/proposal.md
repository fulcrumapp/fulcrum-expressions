# Proposal

## Why

Text expressions generate user-visible labels, messages and values. Their migration must preserve the complete legacy runtime's behavior, including unusual inputs and errors, before TypeScript candidates can be considered for use.

## What Changes

- Characterize and migrate the scoped basic text, slicing/search/replacement/padding, and formatting/inspection functions in three gated, test-only checkpoints.
- Add TypeScript candidates for FIND and REPLACE and validate existing bodies against legacy, including their transitive conversion and list dependencies.
- Require local migration gates and recorded Fulcrum comparison and acceptance for each checkpoint before advancing. Group 03 acceptance remains outstanding, not inferred from a merged PR or Jira status; the user authorized starting the first test-only checkpoint before that acceptance.
- Preserve the complete legacy channel and leave unverified functions on legacy; no production override, deployment, or release is authorized by this change.

## Capabilities

### New Capabilities

- `text-expression-parity`: Legacy-compatible text expression behavior and checkpoint acceptance evidence for a TypeScript migration.

### Modified Capabilities

None.

## Impact

The change affects TypeScript text functions and their migration-owned dependency closure, the legacy comparison harness, focused tests and public declarations where needed. Fulcrum application checks require an actual candidate channel, a comparable legacy channel and reviewable acceptance; no deployment or application access is implied. Existing `ts-hybrid-rollout` requirements remain applicable.
