# Proposal

## Why

[FLCRM-24567](https://fulcrumapp.atlassian.net/browse/FLCRM-24567), under FLCRM-23031, moves app-facing expressions to TypeScript without changing what users see, what data they receive, or when callbacks run. These calls cross the runtime-to-app boundary, so passing local comparisons is necessary but cannot establish Fulcrum parity.

## What Changes

- Verify and adapt the existing bodies for `ALERT`, `CONFIRM`, `MESSAGEBOX`, `OPENURL`, `PROGRESS`, and `PROMPT` together. Next, implement and compare the empty `REQUEST`, `LOADFILE`, `LOADFORM`, and `LOADRECORDS` bodies. Verify the existing `STORAGE` body third and implement the empty `OPENEXTENSION` body last. None is accepted today.
- Implement the four checkpoints in order as isolated, test-only candidates. For each, compare against complete legacy locally and run `yarn test:migration-gates` before starting the next.
- Defer live Fulcrum and device acceptance, both for [Group 14](https://fulcrumapp.atlassian.net/browse/FLCRM-24571) and between checkpoints, out of this coding pass. [Group 14 PR #172](https://github.com/fulcrumapp/fulcrum-expressions/pull/172) reports no live verification. Deferral is not acceptance: code, a merge, or local parity is not a substitute.
- Keep every Group 15 function on legacy in the shipping bundle. Activation and rollout are outside this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ts-hybrid-rollout`: Add requirements for isolated Group 15 candidates, ordered local parity evidence, deferred application acceptance, and preservation of the shared host invocation and completion contract.

## Impact

The work touches TypeScript function and host-helper sources, migration checkpoint entries, and migration gate fixtures. Fulcrum web, [iOS](https://fulcrumapp.atlassian.net/browse/FLCRM-23124), and [Android](https://fulcrumapp.atlassian.net/browse/FLCRM-23125) supply separate host-capability and live acceptance evidence later. Follow the sequence from [FLCRM-24309](https://fulcrumapp.atlassian.net/browse/FLCRM-24309). This change does not authorize production routing, deployment, app changes, customer targeting, or changes to complete legacy.
