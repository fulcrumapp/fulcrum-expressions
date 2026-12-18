# Spec Delta

## Purpose

Preserves legacy expression results for app form and field metadata, choice
values, repeatable values, and record geometry while keeping device location
independent.

## ADDED Requirements

### Requirement: Form and field reads preserve legacy results
The form and field read checkpoint MUST preserve complete legacy results and errors for DATANAMES, DESCRIPTION, FIELD, FIELDNAMES, FIELDS, FIELDTYPE, FORM, LABEL, and VALUE.

#### Scenario: Known, unknown, and hidden fields
- **WHEN** expressions read known fields, hidden fields, or data names and types absent from the form
- **THEN** each result or error matches the complete legacy runtime

#### Scenario: Nested form metadata
- **WHEN** expressions enumerate fields inside sections and repeatables with supported flattening options
- **THEN** names, field objects, descriptions, labels, and types match complete legacy

### Requirement: Media orientation reads preserve legacy shapes
ISLANDSCAPE and ISPORTRAIT MUST preserve complete legacy results for supported media shapes and missing dimensions.

#### Scenario: Media values with and without dimensions
- **WHEN** orientation expressions receive photo, video, audio, signature, sketch, or other media-shaped values with present, missing, or null dimensions
- **THEN** their results or errors match complete legacy

### Requirement: Choice and repeatable reads preserve legacy results
The choice and repeatable read checkpoint MUST preserve complete legacy results and errors for CHOICEVALUE, CHOICEVALUES, HASOTHER, ISSELECTED, OTHER, REPEATABLESUM, and REPEATABLEVALUES.

#### Scenario: Choice values and Other responses
- **WHEN** choice expressions receive empty, selected, multi-selected, and Other values
- **THEN** filtered values, selection checks, and Other results match complete legacy

#### Scenario: Nested repeatable values
- **WHEN** repeatable expressions read absent, present, or nested repeatable items including numeric and non-numeric fields
- **THEN** values, flattening order, nulls, and sums match complete legacy

### Requirement: Record geometry remains separate from device location
GEOMETRY, LATITUDE, LONGITUDE, and CURRENTLOCATION MUST preserve complete legacy results while reading recorded geometry independently from the device's current location.

#### Scenario: Geometry and device location are both present
- **WHEN** the current record geometry and device location have different coordinates
- **THEN** GEOMETRY, LATITUDE, and LONGITUDE read the record geometry and CURRENTLOCATION reads the device location

#### Scenario: Geometry or device location is absent
- **WHEN** either context value is missing, null, or replaced by a later record context
- **THEN** each expression matches complete legacy without substituting one location source for the other

### Requirement: Candidates remain legacy-backed until checkpoint acceptance
Each form/field, choice/repeatable, and location candidate MUST remain isolated from standard hybrid overrides until its migration gates and required Fulcrum acceptance have passed.

#### Scenario: Group 07 prerequisite is unresolved
- **WHEN** Group 07 Fulcrum acceptance is absent or unverified
- **THEN** this change does not activate or release a candidate
- **AND** local parity results do not count as Fulcrum acceptance

#### Scenario: Candidate is unverified
- **WHEN** a checkpoint lacks passing migration gates or version- and channel-bound Fulcrum results
- **THEN** its functions continue to run on legacy and the complete legacy channel remains available

#### Scenario: Checkpoint is compared in Fulcrum
- **WHEN** an authorized web and mobile Fulcrum comparison is performed on load and edit
- **THEN** the actual version, channel, inputs, outputs or errors, and acceptance are recorded before advancing to the next checkpoint
