# Spec Delta

## ADDED Requirements

### Requirement: Date and formatting migration advances only after checkpoint acceptance
The date and formatting migration MUST start only once the shared configuration group passes its Fulcrum checks and verified text behavior is available. The dates and times checkpoint MUST pass its local and Fulcrum checks before the formatting checkpoint begins.

#### Scenario: A prerequisite has only local evidence
- **WHEN** shared configuration or the dates and times checkpoint has passed local gates but lacks accepted Fulcrum comparisons
- **THEN** the next checkpoint remains blocked

#### Scenario: A checkpoint is evaluated for acceptance
- **WHEN** the migration evaluates a checkpoint for acceptance
- **THEN** `yarn test:migration-gates` MUST pass for the checkpoint
- **AND** reviewable Fulcrum comparisons with complete legacy MUST identify the expression version, actual loaded channel, supported locales and time zones exercised, and observed field results

### Requirement: Migrated date and time expressions reproduce complete legacy behavior
`DATE`, `DATEADD`, `DATEVALUE`, `DAY`, `MONTH`, `TIMEADD`, `TIMEDIFF`, `TIMESTAMP`, and `YEAR` MUST preserve complete legacy results, result shapes, and errors under the same effective settings and time zone.

#### Scenario: Calendar and time edge cases are evaluated
- **WHEN** equivalent inputs are evaluated in complete legacy and the candidate across supported locales and time zones
- **THEN** leap dates, month boundaries, daylight saving transitions, invalid dates, time differences, and timestamp shapes MUST match
- **AND** date and time-difference field values in Fulcrum MUST match under equivalent settings

### Requirement: Migrated formatting expressions preserve outputs and formatter effects
`FIXED`, `FORMATADDRESS`, `FORMATNUMBER`, and `DOLLAR` MUST preserve complete legacy formatting, error behavior, and observable formatter effects under the same effective settings.

#### Scenario: Currency and formatting options vary
- **WHEN** default and explicit locales, currencies, formatting styles, and digit and grouping options are evaluated
- **THEN** output strings, errors, and currency field values in Fulcrum MUST match complete legacy
- **AND** `FORMATNUMBER` MUST preserve observable changes to the caller's options, including when the object is reused

#### Scenario: Host formatting availability varies
- **WHEN** the host formatter is present or unavailable
- **THEN** host invocations and their inputs, or fallback results when the host is unavailable, MUST match complete legacy

#### Scenario: Address separators are supplied
- **WHEN** `FORMATADDRESS` receives an options object with `lineSeparator` or `partSeparator`
- **THEN** the result MUST match complete legacy, including default and empty separators
- **AND** existing TypeScript callers using positional separators MUST retain their signatures and equivalent formatting

### Requirement: Unverified date and formatting expressions stay on legacy
The regular release MUST leave unverified date, time, and formatting functions on legacy, and the complete legacy channel MUST remain independently loadable for comparison and rollback.

#### Scenario: Candidate verification is missing or fails
- **WHEN** candidate channel identity cannot be confirmed or candidate behavior diverges
- **THEN** the affected TypeScript implementations MUST NOT be selected for release
- **AND** complete legacy remains available without candidate overrides
