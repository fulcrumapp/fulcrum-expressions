## ADDED Requirements

### Requirement: Unaccepted candidates remain test-only
Collections candidates MUST remain isolated and test-only, without production
override, deployment or runtime-selection changes. Group 02 acceptance MUST NOT
be inferred from local implementation or tests.

The user explicitly authorized collections implementation before Group 02
Fulcrum acceptance on 2026-12-03.

#### Scenario: Test-only or legacy execution evidence
- **WHEN** a merged scalar change, local parity, or a live runtime selecting
  only legacy scalar implementations is the available evidence
- **THEN** it MUST NOT satisfy Group 02 Fulcrum TypeScript acceptance
- **AND** collections candidates MUST remain test-only
- **AND** statistics and factorial checkpoints MUST remain unstarted until
  the collections checkpoint has passed its Fulcrum acceptance checks

### Requirement: Scoped functions preserve legacy behavior
The hybrid runtime MUST match legacy results, types, errors, observable
mutations, ordering and dependency-mediated behavior for each migrated
function. The complete legacy runtime MUST remain available and unverified
functions MUST continue to execute on legacy.

#### Scenario: Collections checkpoint
- **WHEN** ARRAY, COMPACT, COUNT, COUNTA, COUNTBLANK, FIRST, FLATTEN, GROUP,
  LAST, PLUCK, SORT, and UNIQUE are migrated
- **THEN** nested lists, empty and mixed inputs, blanks, duplicates, callback
  behavior, ordering and input-array changes MUST match legacy
- **AND** unverified functions and dependencies MUST NOT be exposed as overrides

#### Scenario: Totals and statistics checkpoint
- **WHEN** AVERAGE, GCD, LCM, MAX, MAXA, MEDIAN, MIN, MINA, PRODUCT, SUM,
  and SUMSQ are migrated
- **THEN** their coercion, flattening, alias behavior, values and errors MUST
  match legacy across nested, empty and mixed input
- **AND** verified Group 01 NUM semantics MUST be preserved where legacy uses NUM

#### Scenario: Factorial checkpoint
- **WHEN** FACT and FACTDOUBLE are migrated
- **THEN** their cache exports MUST remain array-valued rather than callable
- **AND** cache identity, contents, reuse, clearing and lifecycle effects MUST
  match legacy, including across recalculation and runtime reinitialization

### Requirement: Each checkpoint requires automated and application acceptance
Each checkpoint MUST run `yarn test:migration-gates` and compare against
legacy, including nested lists, empty and mixed inputs, duplicates, ordering,
input-array changes, and factorial cache reuse and reset as applicable.
Each checkpoint MUST be accepted in Fulcrum before the next begins.

#### Scenario: Checkpoint ready for app acceptance
- **WHEN** its automated gates pass and an authorized candidate is available
- **THEN** reviewers MUST compare a recalculated and reopened Fulcrum record
  containing mixed or empty values with legacy
- **AND** they MUST record version, actual selected channel and URL,
  environment, inputs, results, errors and observable changes with reviewable
  acceptance before starting the next checkpoint

#### Scenario: Evidence is missing or results differ
- **WHEN** automated or app evidence is missing, unaccepted or mismatched
- **THEN** the checkpoint MUST NOT be accepted and the next MUST NOT begin
- **AND** affected unverified functions MUST remain on legacy or be returned
  to legacy by an authorized owner before correction and revalidation
