# Form Settings Effects

## Purpose

Preserve the visible and host-consumed effects of form settings expressions as their implementations migrate.

## ADDED Requirements

### Requirement: Form and field updates preserve legacy effects
The scoped form and field attribute functions MUST emit the same ordered effects, return behavior, and errors as complete legacy for the same invocation and prepared form.

#### Scenario: Mixed supported and unsupported attributes
- **WHEN** SETFORMATTRIBUTES receives supported attributes before and after an unsupported attribute
- **THEN** it emits each supported `update-element` in legacy enumeration order and skips the unsupported attribute without suppressing later updates
- **AND** each effect preserves the legacy `type`, target `key`, `attribute`, and serialized `value`

#### Scenario: Target and argument selection
- **WHEN** SETFORMATTRIBUTES receives a single attributes argument, an explicit field, `@form`, `@status`, `@project`, or an unknown field
- **THEN** its selected target, emitted effects and no-op or error behavior match legacy for the exact argument count, including an explicit omitted or undefined second argument

#### Scenario: Field setters and aliases
- **WHEN** SETDESCRIPTION, SETDISABLED, SETHIDDEN, SETLABEL, SETMAXLENGTH, SETMINLENGTH, SETREADONLY, or SETREQUIRED is invoked
- **THEN** its effect and value coercion match legacy, including SETDISABLED's behavior as the SETREADONLY alias
- **AND** false, null, and omitted values are compared independently without converting false to null

### Requirement: Choices and special-field settings preserve legacy effects
The scoped choices, filters, status and project functions MUST preserve legacy normalization, target selection, effect order and error or no-op behavior.

#### Scenario: Choice inputs and filters
- **WHEN** SETCHOICES or SETCHOICEFILTER receives scalar, array, object, empty, false, null, omitted, and unsupported input shapes as applicable
- **THEN** the resulting choices or filters, serialization, effects and errors match complete legacy

#### Scenario: Status and project wrappers
- **WHEN** SETSTATUSFILTER, SETSTATUSHIDDEN, SETSTATUSREADONLY, SETPROJECTHIDDEN, or SETPROJECTREADONLY is invoked
- **THEN** it matches the corresponding legacy filter, hidden, or readonly operation on `@status` or `@project`
- **AND** false, null, and omitted values retain their legacy distinctions

### Requirement: Configuration results preserve legacy effects
SETCONFIGURATION MUST preserve legacy supported-key filtering, ordered `configure` result shape, serialization, and error or no-op behavior.

#### Scenario: Mixed settings and falsy values
- **WHEN** supported settings surround an unsupported setting and contain false, zero, empty string, null, or omitted values
- **THEN** supported settings produce legacy-equivalent ordered effects, unsupported settings are skipped, and non-null falsy values are serialized rather than changed to null

### Requirement: Checkpoint acceptance uses automated and application evidence
Each scoped checkpoint MUST pass migration gates and an accepted Fulcrum comparison against complete legacy before the next checkpoint advances or its unverified functions are routed to TypeScript.

#### Scenario: Local parity passes but live acceptance is missing
- **WHEN** `yarn test:migration-gates` passes for a checkpoint without accepted Fulcrum evidence
- **THEN** the checkpoint remains unverified, its functions remain legacy-backed, and the next checkpoint does not advance

#### Scenario: Fulcrum comparison is recorded
- **WHEN** a checkpoint is checked in Fulcrum
- **THEN** reviewers compare required, hidden, read-only, labeled, and filtered behavior relevant to the checkpoint during editing and after saving and reopening
- **AND** evidence records exact package version, actual selected channel, environment, checkpoint, inputs, outputs or errors, observed results and acceptance against legacy before advancing

#### Scenario: Prerequisite or comparison fails
- **WHEN** Group 12 Fulcrum acceptance is unverified, or a checkpoint's gates or live comparison fail or are unavailable
- **THEN** implementation does not start without the prerequisite, and the affected checkpoint does not advance or activate
- **AND** the complete legacy channel remains available for fallback and any failure is corrected and revalidated before proceeding
