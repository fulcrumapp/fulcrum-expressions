# Spec Delta

## Purpose

Preserve legacy text expression results and errors as their implementations migrate to TypeScript.

## ADDED Requirements

### Requirement: Text candidates preserve legacy observations
Each scoped TypeScript text candidate MUST match the complete legacy runtime for results, value types, errors and observable side effects across normal, blank and invalid inputs.

#### Scenario: Basic text and aliases
- **WHEN** CHAR, CLEAN, CODE, CONCAT, CONCATENATE, LEN, LOWER, PROPER, STRING, TRIM or UPPER is evaluated with representative valid, blank, nested and invalid inputs
- **THEN** the candidate and legacy produce equivalent observations
- **AND** CONCAT and CONCATENATE preserve legacy alias behavior for variadic and nested arguments

#### Scenario: Search, slicing and replacement
- **WHEN** CONTAINS, FIND, LEFT, LPAD, MID, REPLACE, RIGHT, RPAD, SEARCH or SUBSTITUTE is evaluated with valid and invalid arguments
- **THEN** the candidate and legacy produce equivalent observations, including one-based positions, Unicode, empty search strings, omitted versus explicit null arguments and repeated replacements

#### Scenario: Formatting and inspection
- **WHEN** FORMAT or INSPECT receives normal, blank or invalid values, including structured values
- **THEN** the candidate produces the same text or error as legacy

#### Scenario: CLEAN missing and invalid values
- **WHEN** CLEAN receives an omitted argument or null
- **THEN** it returns the same empty text as legacy
- **WHEN** CLEAN receives a value whose legacy operation throws
- **THEN** the candidate exposes the same error rather than suppressing it

### Requirement: Text checkpoint advancement requires evidence
Text implementation MUST NOT start until Group 03 Fulcrum checks have reviewable acceptance, unless the user explicitly authorizes an early, test-only checkpoint. Each text checkpoint MUST pass its automated migration gates and be accepted in Fulcrum before the next checkpoint starts.

#### Scenario: Group 03 acceptance is absent
- **WHEN** Group 03 lacks accepted Fulcrum results for its required checkpoints and no early-start exception is authorized
- **THEN** text implementation remains blocked

#### Scenario: An early-start exception is authorized
- **WHEN** the user explicitly authorizes the first test-only text checkpoint before Group 03 app acceptance
- **THEN** Group 03 acceptance remains outstanding
- **AND** the current text checkpoint still requires its own app acceptance before the next starts

#### Scenario: A checkpoint is compared in Fulcrum
- **WHEN** the current text checkpoint is evaluated
- **THEN** `yarn test:migration-gates` passes
- **AND** generated labels, messages and text values for normal, blank and invalid inputs are compared between the actual candidate and complete legacy channels
- **AND** recorded evidence identifies version, actual selected channel and URL, environment, inputs, results or errors, and reviewer acceptance before the next checkpoint begins

#### Scenario: Missing candidate or mismatch
- **WHEN** the candidate channel cannot be identified, app comparison is unavailable, or results differ
- **THEN** the checkpoint remains unaccepted and subsequent checkpoints do not start

### Requirement: Unverified text remains on legacy
The complete legacy channel MUST remain available, and text functions without verified acceptance MUST continue to execute on legacy in the production hybrid channel.

#### Scenario: Candidate has only local test evidence
- **WHEN** a TypeScript text candidate has passed local tests but not Fulcrum acceptance
- **THEN** the candidate is test-only and the release registry continues to route that function to legacy
- **AND** no deployment or activation is implied
