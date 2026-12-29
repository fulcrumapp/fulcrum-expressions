# Spec Delta

## MODIFIED Requirements

### Requirement: Hybrid overrides use same-name implementations without a routing manifest
The hybrid channel MUST select TypeScript implementations by same-name override of CoffeeScript functions and MUST NOT require a per-function routing manifest. For Group 15 host interactions, only implementations verified through the host interaction checkpoints are eligible for a shipping override.

#### Scenario: A function is or is not overridden
- **WHEN** a function has both CoffeeScript and TypeScript implementations and the TypeScript implementation is eligible for shipping
- **THEN** the hybrid channel executes its TypeScript implementation
- **AND** when it has no eligible TypeScript implementation, the hybrid channel executes its CoffeeScript implementation

#### Scenario: A host interaction candidate is not yet verified
- **WHEN** a Group 15 candidate is a stub, has not passed its applicable checkpoint, or has missing or failed app evidence
- **THEN** the shipping hybrid continues to use CoffeeScript for that function
- **AND** controlled candidate-only runs do not change shipping routing or the complete legacy fallback

## ADDED Requirements

### Requirement: Host interaction checkpoints require application acceptance in sequence
Group 15 implementation MUST wait for Group 14 Fulcrum acceptance and build on verified Groups 12–14 behavior. The checkpoints MUST proceed in order: UI, requests and loaders, storage, then extension. Each MUST pass the migration gates and independently demonstrate parity in controlled Fulcrum runs before the next checkpoint starts.

#### Scenario: A checkpoint is evaluated for acceptance
- **WHEN** a checkpoint is evaluated against complete legacy
- **THEN** the evidence identifies the exact release or candidate build, actual loaded channel, environment and host, fixture, action and callback order, observed results or errors, and disposition
- **AND** success, error, timeout and unsupported behavior are compared where applicable, with non-applicability explained
- **AND** mocks, publication, a flag setting, or fallback execution alone do not establish candidate acceptance

#### Scenario: A predecessor or applicable host check is not verified
- **WHEN** Group 14 acceptance is missing before implementation or a checkpoint has incomplete or failed required evidence
- **THEN** work does not start or progress to the next checkpoint respectively
- **AND** the affected functions retain their legacy route

### Requirement: Host calls preserve effect payloads and completion ownership
Migrated UI, request, and loader functions MUST preserve legacy-visible effects, ordered result and callback semantics, encoded payloads, and applicable error behavior. A terminal async completion MUST NOT replay a user callback or duplicate a host effect.

#### Scenario: A dialog or URL action is consumed
- **WHEN** a fixture emits alert, progress or URL results or invokes a confirmation, prompt or message box
- **THEN** effect order, text and input coercion, progress dismissal, URL encoding, and callback results match legacy
- **AND** a validation error dialog and retry occur in the legacy order, with only the accepted response reaching the user callback

#### Scenario: A request or loader completes
- **WHEN** a host completes a request or file, form or records load
- **THEN** the serialized options, encoding, callback arguments and results match legacy, including file conversion and post-callback assignment
- **AND** overlapping operations can complete out of order without exchanging results or replaying a completion

#### Scenario: A hook is absent or a response fails, times out, or arrives late
- **WHEN** a required async hook is absent or the host reports failure or timeout, or a completion arrives after close
- **THEN** applicable error and completion semantics match legacy without a silent success, fabricated result, or retry
- **AND** duplicate or stale completion does not produce a second action or reach a different record

### Requirement: Storage keeps the legacy backing store and scope
Migrated storage MUST preserve browser storage selection and the default native host scope, including observable coercions, missing-hook behavior, and persistence boundaries.

#### Scenario: A fixture reads and writes storage
- **WHEN** a fixture sets, enumerates, reads, removes or clears its own test keys, including after reopening the editor
- **THEN** selection of the backing store, key and value coercion, and scope match legacy
- **AND** missing support does not create a new store or report fabricated persistence

### Requirement: Extension messages stay with the owning session
Migrated extension open results and message delivery MUST preserve the legacy payload and ordering. Terminal closure MUST retire the owning handler without duplicate terminal effects or delivery to a closed or different session.

#### Scenario: Independent extension sessions receive messages
- **WHEN** a fixture opens multiple sessions and receives ordinary messages, a terminal close, and a duplicate or late message
- **THEN** each ordinary message reaches only its owning open session in order
- **AND** terminal delivery occurs at most once and the closed handler does not act again
- **AND** an unsupported open or a cleanup path that cannot be verified does not qualify the function for an override
