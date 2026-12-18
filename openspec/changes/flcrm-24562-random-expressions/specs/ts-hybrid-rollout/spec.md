## ADDED Requirements

### Requirement: Random expressions preserve legacy behavior under identical draws
The TypeScript `RAND`, `RANDBETWEEN`, and `SHUFFLE` candidates MUST preserve legacy argument, result, error, and input-mutation behavior when given identical random draws.

#### Scenario: Number draws exercise bounds and coercion
- **WHEN** both implementations receive the same sequence including exact zero, near one, and draws that select both endpoints for an ordered integer range
- **THEN** `RAND` returns values in `[0, 1)` and `RANDBETWEEN` matches legacy for integer, fractional, equal, reversed, and coercible bounds, including the legacy exact-zero result
- **AND** missing or invalid arguments preserve legacy failure behavior and random draw consumption

#### Scenario: Shuffle preserves the first input collection
- **WHEN** both implementations shuffle with the same sequence and receive arrays with duplicates or nested values, array-like inputs, missing or invalid values, or extra arguments
- **THEN** the returned order, entry counts, and errors match legacy
- **AND** neither implementation mutates the source collection or flattens nested entries

### Requirement: Random expression activation requires recorded application evidence
Isolated candidate preparation MAY proceed before Group 09's Fulcrum checks under the user's explicit authorization. The random functions MUST remain on legacy in standard routing until Group 09 and their own automated and Fulcrum checks pass, and the complete legacy channel MUST remain independently loadable.

#### Scenario: Local or prerequisite evidence is missing
- **WHEN** Group 09 acceptance is missing or the random batch has not passed `yarn test:migration-gates` and live checks
- **THEN** the random functions remain CoffeeScript-backed in standard routing
- **AND** local source and test results do not count as deployed acceptance

#### Scenario: Authorized Fulcrum runtime exercises live draws
- **WHEN** the candidate and complete legacy are available in an authorized Fulcrum environment
- **THEN** live `RAND` draws stay in `[0, 1)`, and `RANDBETWEEN` integer draws are checked against the requested bounds, with the exact-zero compatibility edge distinguished from ordinary draws
- **AND** `SHUFFLE` returns all input entries with their original multiplicities; separate draws need not match
- **AND** reviewable evidence records each observed version, actual runtime channel, results, and remaining gaps before advancing
