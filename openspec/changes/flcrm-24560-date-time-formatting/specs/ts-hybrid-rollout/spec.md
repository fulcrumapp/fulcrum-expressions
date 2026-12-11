# Spec Delta

## ADDED Requirements

### Requirement: Date and formatting migration advances only after checkpoint acceptance
Release of date and formatting migration MUST wait until the shared configuration group passes its Fulcrum checks and verified text behavior is available. The dates and times checkpoint MUST pass its local and Fulcrum checks before the formatting checkpoint is accepted. Draft-only wiring may be prepared without treating those checks as complete.

#### Scenario: A prerequisite has only local evidence
- **WHEN** shared configuration or the dates and times checkpoint has passed local gates but lacks accepted Fulcrum comparisons
- **THEN** release and acceptance of the next checkpoint remain blocked

#### Scenario: A checkpoint is evaluated for acceptance
- **WHEN** the migration evaluates a checkpoint for acceptance
- **THEN** `yarn test:migration-gates` MUST pass for the checkpoint
- **AND** reviewable Fulcrum comparisons with complete legacy MUST identify the expression version, actual loaded channel, supported locales and time zones exercised, and observed field results

### Requirement: Migrated date and time expressions reproduce complete legacy behavior
`DATE`, `DATEADD`, `DATEVALUE`, `DAY`, `MONTH`, `TIMEADD`, `TIMEDIFF`, `TIMESTAMP`, and `YEAR` MUST match the complete legacy channel under the same effective settings and time zone, including the intentional shared `TIMEADD` change below.

#### Scenario: Calendar and time edge cases are evaluated
- **WHEN** equivalent inputs are evaluated in complete legacy and the candidate across supported locales and time zones
- **THEN** leap dates, month boundaries, daylight saving transitions, invalid dates, time differences, and timestamp shapes MUST match
- **AND** date and time-difference field values in Fulcrum MUST match under equivalent settings

#### Scenario: An amount converts to NaN
- **WHEN** `TIMEADD` coerces an amount to `NaN`
- **THEN** both channels MUST return no value rather than formatting the invalid result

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
- **WHEN** `FORMATADDRESS` receives an options object or positional `lineSeparator` and `partSeparator` strings
- **THEN** both channels MUST honor the supplied separators, including empty strings, and retain defaults for omitted separators
- **AND** existing TypeScript callers using positional separators MUST retain their signatures and equivalent formatting

### Requirement: Unverified date and formatting expressions stay on legacy
The regular release MUST leave unverified date, time, and formatting functions on legacy, and the complete legacy channel MUST remain independently loadable for comparison and rollback.

#### Scenario: Candidate verification is missing or fails
- **WHEN** candidate channel identity cannot be confirmed or candidate behavior diverges
- **THEN** the affected TypeScript implementations MUST NOT be selected for release
- **AND** complete legacy remains available without candidate overrides

### Requirement: Prepare hybrid selection without changing release gates
The draft hybrid registry MUST select the nine date/time and four formatting TypeScript candidates under the existing `expressions-ts-migration` channel contract without adding a flag. The two intentional formula behavior changes MUST apply in both channels.

#### Scenario: Draft channels are compared
- **WHEN** the actual hybrid and complete legacy bundles are built for comparison
- **THEN** strict production compilation and parity checks MUST exercise actual configuration and host formatting behavior without synthetic configuration synchronization
- **AND** the existing selector maps flag-on to hybrid and flag-off to complete legacy
- **AND** draft wiring alone MUST NOT be treated as release authorization or Fulcrum acceptance
