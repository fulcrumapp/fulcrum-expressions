# Spec Delta

## ADDED Requirements

### Requirement: Group 15 candidates stay isolated from shipping
Group 15 TypeScript implementations MUST run only in controlled candidate runtimes. This change MUST NOT alter which implementation the shipping hybrid executes for a Group 15 function, and MUST NOT change complete legacy.

#### Scenario: A candidate exists for a Group 15 function
- **WHEN** the shipping hybrid and complete legacy bundles are built
- **THEN** each Group 15 function behaves as its CoffeeScript implementation
- **AND** only the controlled candidate runtime executes the TypeScript implementation

### Requirement: Host interaction checkpoints proceed in order on local evidence
Implementation MUST proceed in order: UI, requests and loaders, storage, then extension. Each checkpoint MUST compare the candidate with complete legacy and pass the migration gates before the next starts. Local evidence MUST be labeled local only.

#### Scenario: A checkpoint is completed locally
- **WHEN** a checkpoint passes local parity and the migration gates
- **THEN** its record identifies the revision, fixtures, results and local-only channel
- **AND** observed differences from legacy and unproven lifecycle safety are recorded as gaps

### Requirement: Host interaction acceptance requires application evidence
A Group 15 function MUST NOT be treated as accepted until Group 14 Fulcrum acceptance is recorded and the function's checkpoint has demonstrated parity in controlled Fulcrum runs. Deferring those runs MUST NOT mark them satisfied.

#### Scenario: A checkpoint is evaluated for acceptance
- **WHEN** a checkpoint is evaluated against complete legacy
- **THEN** the evidence identifies the exact release or candidate build, actual loaded channel, environment and host, fixture, action and callback order, observed results or errors, and disposition
- **AND** success, error, timeout and unsupported behavior are compared where applicable, with non-applicability explained
- **AND** mocks, local parity, publication, a flag setting, or fallback execution alone do not establish acceptance

#### Scenario: Required evidence is deferred or fails
- **WHEN** Group 14 acceptance or a checkpoint's application evidence is missing or failed
- **THEN** the affected functions stay unaccepted and on legacy

### Requirement: Host calls preserve effect payloads and completion ownership
UI, request, and loader candidates MUST preserve legacy-visible effects, ordered result and callback semantics, encoded payloads, and applicable error behavior. A candidate MUST NOT add a retry, a second completion owner, or a replay that legacy does not have.

#### Scenario: A dialog or URL action is consumed
- **WHEN** a fixture emits alert, progress or URL results or invokes a confirmation, prompt or message box
- **THEN** effect order, text and input coercion, progress dismissal, URL encoding, and callback results match legacy
- **AND** a validation error dialog and retry occur in the legacy order, with only the accepted response reaching the user callback

#### Scenario: A request or loader completes
- **WHEN** a host completes a request or file, form or records load
- **THEN** the serialized options, encoding, callback arguments and results match legacy, including file conversion and post-callback assignment
- **AND** overlapping operations can complete out of order without exchanging results or replaying a completion

#### Scenario: A hook is absent or a response fails or times out
- **WHEN** a required async hook is absent or the host reports failure or timeout
- **THEN** applicable error and completion semantics match legacy without a silent success, fabricated result, or retry

#### Scenario: A completion is duplicated or arrives after the form is prepared again
- **WHEN** a completion identifier is delivered twice, or after another form is prepared on the same runtime
- **THEN** the candidate behaves as legacy does
- **AND** a second or wrong-record action that legacy permits is recorded as a gap, not claimed safe

### Requirement: Storage keeps the legacy backing store and scope
The storage candidate MUST preserve browser storage selection and the default native host scope, including observable coercions, missing-hook behavior, and persistence boundaries.

#### Scenario: A fixture reads and writes storage
- **WHEN** a fixture sets, enumerates, reads, removes or clears its own test keys, including after reopening the editor
- **THEN** selection of the backing store, key and value coercion, and scope match legacy
- **AND** missing support does not create a new store or report fabricated persistence

### Requirement: Extension messages stay with the owning session
The extension candidate MUST preserve the legacy open payload, ordering, per-session message delivery and handler retirement. Lifecycle safety that legacy does not guarantee MUST be recorded as a gap and MUST keep the function unaccepted.

#### Scenario: Independent extension sessions receive messages
- **WHEN** a fixture opens multiple sessions and receives ordinary messages, a terminal close, and a duplicate or late message
- **THEN** each message reaches only its owning open session in order
- **AND** after a terminal message is handled successfully the handler does not act again

#### Scenario: Cleanup cannot be guaranteed
- **WHEN** a handler throws or re-enters during terminal delivery, a session is never closed, or another form is prepared while a session is open
- **THEN** the candidate behaves as legacy does and the gap is recorded
