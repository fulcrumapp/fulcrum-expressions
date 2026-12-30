# Spec Delta

## Purpose

Preserve when data event actions run, how they are cancelled and what they change while migrating events, timers and field effects to TypeScript.

## ADDED Requirements

### Requirement: Event registration preserves legacy behavior
`ON` MUST match the complete legacy runtime's accepted argument forms, event and field validation, error messages, return values and registration scope.

#### Scenario: Valid and invalid registrations
- **WHEN** form, field, repeatable, geometry, media, click or extension-message handlers are registered with valid, missing or mismatched targets
- **THEN** acceptance, errors and return values match legacy, including `click` on hyperlink and button fields

#### Scenario: Duplicate registration
- **WHEN** the same or an equivalent callback is registered more than once for an event and target
- **THEN** each registration runs as often and in the same position as in legacy

### Requirement: Event dispatch order is preserved
Dispatch MUST invoke the same handlers as legacy, in the same order, only for the matching event and target, with the same effects and error behavior.

#### Scenario: Multiple handlers and effects
- **WHEN** field-effect handlers, script handlers and form-level or field-level handlers exist for an event
- **THEN** invocation order and the ordered result list match legacy, including effects captured during script initialization

#### Scenario: Registration changes during dispatch
- **WHEN** a handler registers or removes handlers, or throws, while its event is being dispatched
- **THEN** the handlers run in the current and next dispatch match legacy

### Requirement: Event removal preserves legacy behavior
`OFF` MUST match legacy removal of handlers, including which registrations are removed, which argument forms raise errors and what remains registered.

#### Scenario: Remove by callback or target
- **WHEN** handlers are removed by target and callback, by target only, or with an unknown callback
- **THEN** the remaining handlers and their order match legacy, including removal of all duplicates of a removed callback

#### Scenario: Forms that legacy rejects
- **WHEN** `OFF` is called without a string target, including with a form-level event name and callback
- **THEN** it raises the legacy error and removes no handlers

### Requirement: Timer scheduling preserves legacy behavior
`SETTIMEOUT` and `SETINTERVAL` MUST match legacy host requests, returned identifiers, firing count, callback effects and behavior on hosts without timer support.

#### Scenario: One-shot and repeating timers
- **WHEN** timeouts and intervals are scheduled and the host completes them in any order
- **THEN** each timeout fires once, each interval repeats, and requests, identifiers and ordered effects match legacy

#### Scenario: Internal delayed calls
- **WHEN** another expression function or a field effect depends on delayed execution
- **THEN** its host requests and callback results match legacy

### Requirement: Cancelled timers do not run
`CLEARTIMEOUT` and `CLEARINTERVAL` MUST prevent the cancelled callback from producing any effect, even when the host later completes the outstanding request.

#### Scenario: Cancel before completion
- **WHEN** a timer is cleared and the host then completes its pending request
- **THEN** the callback does not run and no further request is scheduled for it

#### Scenario: Cancel inside an interval or with a foreign identifier
- **WHEN** an interval clears itself, an identifier is cleared twice or unknown, or a timeout identifier is passed to `CLEARINTERVAL` or the reverse
- **THEN** which timers continue matches legacy

### Requirement: Repeatable and calculation scope are preserved
Events, timers and field effects MUST keep legacy repeatable-scope behavior and calculation restrictions.

#### Scenario: Repeatable entry events and delayed writes
- **WHEN** handlers or timers run while entries are created, edited, saved, validated or left
- **THEN** the record or entry read and written, and unchanged sibling entries, match legacy

#### Scenario: Use in a calculation
- **WHEN** any function in this capability is called from a calculation expression
- **THEN** rejection or effects match legacy for that function

### Requirement: Field effects preserve legacy behavior
`APPLYFIELDEFFECTS` MUST match legacy registration, condition evaluation and actions, both when called directly and when configured on the form and applied at initialization.

#### Scenario: Initialization from form configuration
- **WHEN** a form with field effects, with or without a script, initializes
- **THEN** effects are registered once, before script handlers, and initialization results and errors match legacy

#### Scenario: Conditions and actions
- **WHEN** an effect has empty, satisfied, unsatisfied or unsupported conditions, choice or classification values, unknown action types or missing members
- **THEN** the writes performed, their order and any errors match legacy

#### Scenario: Direct call
- **WHEN** `APPLYFIELDEFFECTS` receives valid, missing or malformed input from a script
- **THEN** its registrations, return value and errors match legacy

### Requirement: Default cancellation is preserved
`PREVENTDEFAULT` MUST emit the same cancel action as legacy, with the same position, count and return value, and the host MUST apply it as it does for legacy.

#### Scenario: Cancel a validation or save
- **WHEN** a handler calls `PREVENTDEFAULT` once or repeatedly during an event that the host allows to be cancelled
- **THEN** the emitted actions and the observed block of the record or entry action match legacy

### Requirement: Closed records receive no late or duplicate actions
After a record or entry session is closed, migrated behavior MUST NOT act on it or on another record, and reopening MUST NOT accumulate handlers or timers.

#### Scenario: Close with pending timers, then reopen
- **WHEN** a record is closed with timeouts and intervals pending and then the same or another record is opened
- **THEN** no earlier callback changes values, shows messages or saves, and each load, change, validate and save action occurs once

#### Scenario: Legacy also acts late
- **WHEN** either runtime produces a late or duplicate action on a channel
- **THEN** the checkpoint is not accepted for that channel, the finding is recorded and the affected functions stay on legacy

### Requirement: Checkpoint acceptance keeps legacy fallback
Each checkpoint MUST pass `yarn test:migration-gates` and an authorized Fulcrum comparison, after Group 13 has passed its Fulcrum checks, before the next is accepted. Unverified functions MUST use legacy and complete legacy MUST remain loadable.

#### Scenario: Record application evidence
- **WHEN** a checkpoint is compared on an applicable host
- **THEN** the record states version, actual channel, inputs, expected and observed results, and the legacy fallback result

#### Scenario: Missing prerequisite or evidence
- **WHEN** Group 13 acceptance, host access, authorization or a comparison result is missing, or results differ
- **THEN** acceptance stays open and the affected functions use legacy
