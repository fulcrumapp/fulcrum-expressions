# Spec Delta

## ADDED Requirements

### Requirement: The standard hybrid includes Groups 02 through 05 together
The standard hybrid MUST register the 91 functions scoped by FLCRM-24561, FLCRM-24558, FLCRM-24559, and FLCRM-24557 alongside `PI`, `TRUE`, and `FALSE`; Group 01 globals and other unregistered functions MUST remain CoffeeScript-backed.

#### Scenario: Standard hybrid and legacy are built
- **WHEN** the standard runtime channels are built
- **THEN** the hybrid MUST apply exactly the intended 94 overrides and retain the complete legacy export inventory
- **AND** legacy MUST remain complete and independent of the TypeScript overlay
- **AND** migration gates MUST compare outputs and errors with legacy and cover aliases, cache identity, and configuration lifecycle

#### Scenario: Legacy and TypeScript read shared settings
- **WHEN** configuration is initialized, merged, replaced, or reset in the hybrid sandbox
- **THEN** migrated getters and remaining CoffeeScript functions MUST read the same effective configuration
- **AND** defaults and observable configuration identity MUST match legacy

### Requirement: The feature flag rolls back the entire sandbox
Fulcrum MUST use `expressions-ts-migration` to select the entire sandbox. False or unreadable flag values MUST select complete legacy. This change MUST NOT deploy a release or change flag values.

#### Scenario: Organizations already use hybrid
- **WHEN** the migration release is deployed and an organization already has the flag enabled
- **THEN** the selected hybrid sandbox MUST include all registered groups without a separate per-group toggle

#### Scenario: Hybrid starts but returns incorrect results
- **WHEN** a running hybrid sandbox produces an incorrect result
- **THEN** rollout documentation MUST direct the operator to disable the flag for affected organizations and reload or reopen the editor to select complete legacy
- **AND** it MUST distinguish this rollback from startup fallback, which handles failure to initialize and does not detect incorrect results

## MODIFIED Requirements

### Requirement: Passing batches enter hybrid incrementally
Each migrated batch that passes its required gates MUST be included in the hybrid release when merged and released, alongside complete legacy, without a separate final-promotion milestone. Under FLCRM-25036, Groups 02–05 MAY be registered in a single batch before per-group application acceptance; registration MUST NOT be treated as acceptance or as authorization to deploy.

#### Scenario: A passing batch is merged and released
- **WHEN** a migration batch passes all required gates and is merged for release
- **THEN** its TypeScript implementations are included in the hybrid release
- **AND** complete legacy is published alongside it
- **AND** no all-functions-complete promotion is required

#### Scenario: Each released batch is accepted in the application runtime before the next
- **WHEN** a gated batch is released in hybrid
- **THEN** application acceptance MUST exercise that release in the flagged Rails application using the parallel `/expv1/hybrid/expressions.html` endpoint rather than the original comparison sandbox
- **AND** evidence MUST identify the revision, environment, selected channel, affected flows, values or errors, lifecycle and host effects, and comparison with legacy
- **AND** for Groups 02–05, evidence MUST include representative results for all four groups and Group 05 settings on open, edit, and reopen across distinct records and organizations
- **AND** a later batch MUST NOT proceed until the released batch's runtime results are accepted
- **AND** problems MUST trigger rollback to legacy and correction and revalidation before advancing
- **AND** publication or isolated contract success alone MUST NOT count as runtime acceptance
