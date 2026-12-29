# Proposal

## Why

[FLCRM-24567](https://fulcrumapp.atlassian.net/browse/FLCRM-24567), under FLCRM-23031, moves app-facing expressions to TypeScript without changing what users see, what data they receive, or when callbacks run. These calls cross the runtime-to-app boundary, so passing local comparisons is necessary but cannot establish Fulcrum parity.

## What Changes

- Verify and adapt the existing bodies for `ALERT`, `CONFIRM`, `MESSAGEBOX`, `OPENURL`, `PROGRESS`, and `PROMPT` together. Next, implement and compare the empty `REQUEST`, `LOADFILE`, `LOADFORM`, and `LOADRECORDS` bodies. Verify the existing `STORAGE` body third and implement the empty `OPENEXTENSION` body last. None is accepted today.
- Wait for [Group 14](https://fulcrumapp.atlassian.net/browse/FLCRM-24571) to pass its Fulcrum checks before starting implementation, and build on verified app effects, events, and callback cleanup from Groups 12–14. [Group 14 PR #172](https://github.com/fulcrumapp/fulcrum-expressions/pull/172) reports no live verification; code, a merge, or local parity is not a substitute.
- For each checkpoint, compare complete legacy and isolated candidates, run `yarn test:migration-gates`, and require controlled Fulcrum evidence with exact versions, actual loaded channels, and outcomes before advancing. Keep complete legacy available and leave unverified functions on legacy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ts-hybrid-rollout`: Define eligibility for same-name host overrides, the ordered app-evidence gates, and preservation of the shared host invocation and completion contract.

## Impact

The future work touches the expression runtime, typed function and result boundaries, and migration gate fixtures. Fulcrum web, [iOS](https://fulcrumapp.atlassian.net/browse/FLCRM-23124), and [Android](https://fulcrumapp.atlassian.net/browse/FLCRM-23125) supply separate host-capability and live acceptance evidence. Follow the sequence from [FLCRM-24309](https://fulcrumapp.atlassian.net/browse/FLCRM-24309). This proposal does not authorize production routing, publishing, app changes, customer targeting, or changes to the complete legacy fallback.
