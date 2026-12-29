# Spec Delta

## Purpose

Preserve record values and host-visible write effects while migrating record editing and save expressions.

## ADDED Requirements

### Requirement: Typed field writes preserve legacy behavior
`SETVALUE` MUST preserve the complete legacy runtime's field lookup, conversion, clearing, errors and editing-scope behavior.

#### Scenario: Write and clear a supported field
- **WHEN** a supported field is written or cleared with any supported input type
- **THEN** the converted value, serialized payload and resulting stored value match legacy

#### Scenario: Invalid or out-of-scope field
- **WHEN** a field has an unsupported type or lies outside the current repeatable editing scope
- **THEN** the error and absence of an unintended write match legacy

#### Scenario: Unknown and system fields
- **WHEN** a name does not resolve to a form field, including system fields
- **THEN** its key, value serialization and effects match legacy without adding new validation

### Requirement: Record setters preserve legacy effects
Assignment, location, project, status and geometry setters MUST match legacy input validation, clearing and host-visible write effects.

#### Scenario: System fields and geometry
- **WHEN** a setter receives valid, missing, null or invalid input
- **THEN** its errors, write count, order, key and serialized value match legacy
- **AND** input objects and unrelated record fields are not changed beyond legacy behavior

### Requirement: Save preserves legacy effects
`SAVE` MUST produce the same host-visible save action and ordering as legacy without additional writes.

#### Scenario: Edits and save
- **WHEN** a data event performs multiple writes and invokes `SAVE`
- **THEN** the emitted action sequence matches legacy in count, order and shape

### Requirement: Checkpoint acceptance protects stored data
Each checkpoint MUST pass migration gates and an authorized Fulcrum comparison against complete legacy before the next checkpoint's acceptance advances. Isolated local preparation MAY proceed in order without live acceptance.

#### Scenario: Compare persisted records
- **WHEN** disposable records are edited, saved and reopened in an identifiable authorized environment
- **THEN** comparison records actual version, channel and results for values, status, project, assignment and geometry
- **AND** comparison checks for extra writes and lost data on applicable web and mobile hosts

#### Scenario: Evidence is missing or fails
- **WHEN** prerequisite or checkpoint acceptance is absent or fails
- **THEN** the affected unverified functions remain on legacy and no subsequent checkpoint advances to acceptance

### Requirement: Complete legacy remains available
The complete legacy channel MUST remain independently available for comparison and fallback throughout migration.

#### Scenario: Roll back an unverified candidate
- **WHEN** a candidate has not passed required checks or is rolled back
- **THEN** the complete legacy implementation handles the affected expressions
