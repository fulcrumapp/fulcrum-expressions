## ADDED Requirements

### Requirement: First batch acceptance precedes activation
Conversion and logic candidates MUST NOT be included in the release override
set until the deployed PI, TRUE, and FALSE batch has reviewable
application-runtime acceptance against legacy.

#### Scenario: Selection-only evidence is available
- **WHEN** evidence establishes only which sandbox loaded
- **THEN** it MUST NOT be treated as proof of expression return-value parity
- **AND** any conversion candidate MUST remain test-only until the first
  batch is accepted

### Requirement: Scoped functions preserve legacy behavior
The hybrid runtime MUST preserve legacy results, types, errors, and applicable
host effects for migrated functions, including mixed TypeScript and legacy
calls. The complete legacy runtime MUST remain available and unverified
functions MUST continue to execute on legacy.

#### Scenario: Conversion checkpoint
- **WHEN** NUM, NUMS, N, T, TYPEOF, and EXISTS are migrated
- **THEN** direct and dependency-mediated calls MUST match legacy
- **AND** no other function is added to the override set without verification

#### Scenario: Decision and predicate checkpoints
- **WHEN** ISBLANK, ISERR, ISERROR, ISLOGICAL, ISNAN, ISNONTEXT, ISNUMBER,
  ISTEXT, AND, COALESCE, ERROR, EXACT, IF, IFERROR, NOT, or OR is migrated
- **THEN** each migrated function MUST match its legacy behavior
- **AND** AND with no arguments MUST match legacy

### Requirement: Each checkpoint requires automated and application evidence
Each checkpoint MUST run `yarn test:migration-gates` and compare missing
values, numeric strings, zero and false, arrays, and errors with legacy.
The deployed hybrid and legacy channels MUST be compared in form preview and
the record editor before beginning the next checkpoint.

#### Scenario: A checkpoint is ready for acceptance
- **WHEN** its automated gates have passed and the checkpoint is deployed
- **THEN** reviewers MUST record release identity, actual selected URL and
  channel, calculated values, types, blanks, errors, lifecycle and host effects
  in both application surfaces and compare them with legacy
- **AND** the next checkpoint MUST NOT begin until those results are accepted

#### Scenario: Results are missing or differ
- **WHEN** application evidence is missing or a comparison fails
- **THEN** the checkpoint MUST NOT be accepted
- **AND** the next checkpoint MUST NOT begin
- **AND** any affected runtime selection MUST be rolled back to complete
  legacy and corrected and revalidated as appropriate by the responsible owner
