# Proposal

## Why

Form and field settings control what users can see and edit. Moving their expression implementations to TypeScript must preserve the observable updates and host behavior rather than changing the editing experience.

## What Changes

- Specify separately verifiable field/form attribute, choice and filter, and configuration-result checkpoints covering all 17 functions in [FLCRM-24568](https://fulcrumapp.atlassian.net/browse/FLCRM-24568).
- Require ordered effect parity, legacy-compatible aliases and edge cases, the migration gates, and recorded Fulcrum editing and reopen comparisons before a checkpoint advances.
- Preserve the complete legacy channel and leave unverified functions on legacy. This proposal changes no runtime routing or deployment.

## Capabilities

### New Capabilities

- `form-settings-effects`: Compatibility and acceptance requirements for form, field, choice, status, project, and configuration effects.

### Modified Capabilities

None.

## Impact

Future work affects the CoffeeScript and TypeScript expression implementations, isolated checkpoint harnesses and migration-gate fixtures, hybrid override selection, and the Fulcrum host that consumes results. Group 12 Fulcrum acceptance and the Group 08 and 12 foundations are prerequisites for implementation; their acceptance is not established by this planning change.
