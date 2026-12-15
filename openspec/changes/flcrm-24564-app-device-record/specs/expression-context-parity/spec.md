# Expression context parity

## Purpose

Preserve expression results for app, device, user and record context as
implementations migrate, including when the active context changes.

## ADDED Requirements

### Requirement: App and device expressions preserve legacy results
The app and device checkpoint MUST preserve complete legacy results and errors
for ALTITUDE, APPLICATION, APPLICATIONBUILD, APPLICATIONINFO, APPLICATIONVERSION,
DEVICEINFO, DEVICEMANUFACTURER, DEVICEMODEL, ISMOBILE, PLATFORM, PLATFORMINFO,
PLATFORMVERSION and VERSIONINFO.

#### Scenario: Defaults and formatting
- **WHEN** context fields or separators are absent, null, empty or falsy
- **THEN** each expression returns the same result or error as complete legacy

#### Scenario: Device and altitude change
- **WHEN** the current app, platform, device or record altitude changes
- **THEN** expressions use the updated context with legacy conversion and formatting semantics

### Requirement: User and record expressions preserve scoped behavior
The user and record checkpoint MUST preserve complete legacy results and errors
for EMAIL, ISNEW, ISROLE, ISUPDATE, PROJECTID, PROJECTNAME, RECORDID,
REPEATABLEID, REPEATABLENUMBER, ROLE, STATUS, STATUSLABEL, USERFULLNAME and MODE.

#### Scenario: Record and repeatable context
- **WHEN** new or existing records and nested repeatables are evaluated
- **THEN** record modes, roles, IDs and repeatable indexes match complete legacy
- **AND** status names and status values remain distinguishable

### Requirement: Context changes do not reuse prior record or organization data
Expression evaluations MUST observe the current record and organization context
after a reopen or organization switch, including absent values.

#### Scenario: Complete replacement context
- **WHEN** a new complete host snapshot omits a value from the previous context
- **THEN** the expression uses the new context's explicit absence or default rather than the previous value

### Requirement: Checkpoints are verified before release
Each checkpoint MUST pass migration gates and application comparison before
its candidate functions are activated; unverified functions MUST remain legacy.

#### Scenario: Preceding group is not accepted
- **WHEN** Group 06 Fulcrum checks have not passed
- **THEN** Group 07 release and live acceptance do not advance
- **AND** isolated local preparation does not count as acceptance

#### Scenario: Fulcrum comparison
- **WHEN** a checkpoint is evaluated in an authorized Fulcrum environment
- **THEN** the version, actual channel, comparison inputs, outputs or errors and acceptance are recorded
- **AND** web and mobile comparisons cover new and existing records, nested repeatables, reopen and organization switch

### Requirement: Complete legacy remains available for rollback
The complete legacy channel MUST remain independently available while candidate
functions migrate.

#### Scenario: Candidate cannot be verified or needs rollback
- **WHEN** a candidate is unverified or a released candidate fails acceptance
- **THEN** the affected functions remain on or return to complete legacy using the existing selection path
