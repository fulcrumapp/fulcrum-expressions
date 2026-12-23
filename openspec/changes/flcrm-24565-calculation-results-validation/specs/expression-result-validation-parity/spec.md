# Spec Delta

## Purpose

Preserve calculation results, validation and record mode behavior across
legacy and migrated expression runtimes.

## ADDED Requirements

### Requirement: Calculation results preserve legacy state and lifecycle
The migrated calculation result functions MUST preserve legacy result, current
value, error, and evaluation lifecycle behavior.

#### Scenario: Write and read the evaluated result
- **WHEN** a calculation writes a result and reads it back
- **THEN** the read and the evaluator's final raw and formatted result match legacy
- **AND** subsequent expressions and fresh evaluations do not inherit stale result state

#### Scenario: Preserve an existing current value
- **WHEN** `ONCE` sees null, undefined, zero, false, an empty string, or another existing value
- **THEN** its selected value matches legacy, including preservation of non-nullish falsy values

### Requirement: Validation and mode effects match legacy
The migrated validation and mode functions MUST preserve legacy result ordering,
messages, error handling, calculation restrictions, and observable mode changes.

#### Scenario: Validation messages and visibility
- **WHEN** expressions or data events report multiple validations or change error visibility
- **THEN** validation entries, field association, message conversion, order, and visible error states match legacy
- **AND** calls restricted in calculations produce the same error as legacy

#### Scenario: Change record mode
- **WHEN** an expression or data event changes mode with valid or invalid arguments
- **THEN** subsequent mode reads and errors match legacy in that context

### Requirement: Acceptance gates migration checkpoints
Each checkpoint MUST pass automated and Fulcrum acceptance before activation,
and functions without accepted evidence MUST remain on legacy routing.

#### Scenario: Predecessor acceptance is absent
- **WHEN** Group 10 lacks accepted Fulcrum checks
- **THEN** isolated local preparation may proceed under explicit user authorization, but live acceptance and activation remain blocked
- **AND** a merged change, Jira status, or local tests do not count as that acceptance

#### Scenario: Evaluate a checkpoint in Fulcrum
- **WHEN** calculation-result or validation-and-mode candidates are checked
- **THEN** `yarn test:migration-gates` passes for that checkpoint
- **AND** actual calculation and data event flows, including reopen, are compared with complete legacy using verified Group 07 and 08 record modes and field values
- **AND** the actual version, channel, results, errors, and fallback outcome are recorded before advancing

#### Scenario: An acceptance check is missing or fails
- **WHEN** any required evidence is missing or a checkpoint fails
- **THEN** affected functions remain on legacy and the complete legacy channel remains available as fallback
- **AND** no affected checkpoint is accepted or activated until the missing or failing check is resolved
