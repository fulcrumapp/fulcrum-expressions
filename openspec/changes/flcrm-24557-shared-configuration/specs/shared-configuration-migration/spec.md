## ADDED Requirements

### Requirement: Group 04 application acceptance remains outstanding
Group 04's Fulcrum checks MUST have reviewable acceptance for its scoped checkpoints, identifying the actual candidate-enabled channel, version, comparisons and acceptance. The user authorized starting Group 05 test-only implementation before this acceptance; that exception MUST NOT be treated as acceptance or deployment authorization.

#### Scenario: Prerequisite evidence is missing
- **WHEN** Group 04 has only local parity, a merged PR, a Done status, or no verified candidate-enabled application comparison
- **THEN** Group 04 acceptance remains outstanding even if Group 05 test-only implementation proceeds

### Requirement: Configuration and locale getters share one lifecycle
CONFIG, CONFIGURE, RESETCONFIG, COUNTRY, CURRENCYCODE, CURRENCYSYMBOL, DECIMALSEPARATOR, GROUPINGSEPARATOR, GROUPINGSIZE, LANGUAGE, LOCALE and TIMEZONE MUST migrate as one checkpoint and observe the same current configuration as remaining CoffeeScript functions.

#### Scenario: Mixed reads follow updates
- **WHEN** either implementation updates or replaces configuration and mixed legacy and TypeScript functions read it
- **THEN** each observes the same current settings and legacy-compatible return and mutation behavior

#### Scenario: Reset restores defaults
- **WHEN** RESETCONFIG follows configured locale and record values
- **THEN** subsequent mixed reads use a fresh legacy-equivalent defaults state without stale record values

#### Scenario: Getter fallback matches legacy
- **WHEN** a scoped locale setting is absent or falsy
- **THEN** its getter returns the corresponding legacy default

### Requirement: Record and organization transitions do not leak settings
The runtime MUST initialize configuration for each record and organization using its current context without retaining settings from the previous context.

At a full evaluation boundary, the host MUST send the complete allowlisted `globals` snapshot followed by the complete `featureVariables` snapshot and `customVariables` before `prepare` and evaluation. Empty custom variables MUST be sent as `{}` to clear the prior context. Missing scoped configuration values MUST use the legacy defaults; other absent context fields MUST be materialized as null. Explicitly supplied null MUST be preserved. Same-context partial setter messages MUST retain their existing merge behavior.

#### Scenario: Switch and reopen
- **WHEN** a record is opened, edited and reopened, or a different record or organization is opened
- **THEN** locale and record settings reflect the current context rather than the previous one
- **AND** remaining legacy consumers and migrated getters agree

### Requirement: Local parity covers stateful transitions
The checkpoint MUST compare candidate and complete legacy behavior with a strict isolated TypeScript closure, including stateful sequences that are not erased by per-invocation test resets.

#### Scenario: Lifecycle operations and mixed callers are compared
- **WHEN** the local checkpoint exercises initialization, CONFIGURE merge and replacement, RESETCONFIG, getters and runtime setup
- **THEN** it compares values, observable mutations, replacement and error behavior against legacy in both mixed-caller directions
- **AND** it covers missing and falsy settings and successive record and organization contexts

### Requirement: Checkpoint acceptance requires local and application evidence
The checkpoint MUST pass `yarn test:migration-gates` and have reviewable candidate-versus-legacy Fulcrum acceptance before being considered complete or used to advance subsequent groups.

#### Scenario: Fulcrum verifies the actual candidate
- **WHEN** an authorized environment compares candidate and legacy on open, edit and reopen across records and organizations
- **THEN** evidence identifies the version, actual selected channel and URL, environment, inputs, settings, outputs or errors, and reviewer acceptance

#### Scenario: Application evidence is unavailable
- **WHEN** the candidate-enabled environment or reviewable application evidence is unavailable
- **THEN** the checkpoint remains unaccepted even if local gates pass

### Requirement: Complete legacy remains the fallback
The complete legacy channel MUST remain available, and unverified functions MUST remain on legacy; test-only candidates MUST NOT change production selection without separate authorization.

#### Scenario: Candidate cannot be accepted
- **WHEN** parity or application checks fail or remain unverified
- **THEN** the candidate is not activated and complete legacy remains the fallback
