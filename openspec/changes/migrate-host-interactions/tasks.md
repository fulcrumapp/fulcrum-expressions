# Tasks

Sections 1–5 are local implementation: isolated candidates, scripted hosts and the sandbox proxy, with no Fulcrum app or device. A checked local task is not acceptance. Section 6 is deferred live acceptance and stays open.

## 1. Local prerequisites

- [x] 1.1 Confirm from the current runtime and proxy, not from unshipped Group 14 work, how each Group 15 function dispatches to its host and completes; verify the isolated harness loads a candidate beside complete legacy and drives both through evaluator and proxy messages.

For every local checkpoint, record the revision, package version, fixtures, comparison result, gate result and local-only channel in `local-evidence.md`. Record mismatches and unproven lifecycle safety as gaps; the affected functions stay on legacy.

## 2. UI: ALERT, CONFIRM, MESSAGEBOX, OPENURL, PROGRESS, PROMPT

- [x] 2.1 Isolate and correct the UI bodies. Compare ordered result arrays, raw returns/errors and exact JSON payloads: overloads, missing and falsy values, button/default/input conversion, URL encoding and non-string rejection, progress show/replace/dismiss, and event versus calculation restrictions.
- [x] 2.2 Through the scripted host and proxy, compare the dialog validation/error/reopen sequence, omitted callback, cancellation and missing hook, callback result/order, and concurrent, duplicate and late completions without duplicate user effects. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify the shipping hybrid still uses legacy for the group.

## 3. Requests and loaders: REQUEST, LOADFILE, LOADFORM, LOADRECORDS

- [x] 3.1 Implement the four stubs in isolation. Compare `REQUEST` defaults, mutations, headers, partial URL escapes and query assembly, redirect flag and JSON versus string body against captured legacy transport payloads. Compare loader selectors/defaults/order/filter/pagination and pass-through result shapes; check reference-file text, JSON, inert JS export, malformed data, and assignment after callback with truthy and falsy callback returns.
- [x] 3.2 Verify the real runtime/proxy completion envelopes, error and null slots, absent hooks, timeout and delayed or out-of-order delivery, duplicate or unknown IDs, and callback-generated effects. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify the unverified functions still route to legacy.

## 4. Storage: STORAGE

- [ ] 4.1 Isolate the storage body and compare browser selection, stable fallback facade, native `default` scope and ignored scope argument, `length`, index zero, numeric and empty keys, null and falsy values, missing hooks, and backend errors without switching stores. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify shipping routing is unchanged.

## 5. Extension: OPENEXTENSION

- [ ] 5.1 Implement the stub in isolation against the existing extension session/dispatch contract. Compare validation, session ID allocation, serialized option/result fields and exact event delivery; probe interleaved sessions, unknown IDs, ordinary versus terminal messages, duplicate close, late messages, close without delivery, and a throwing or reentrant callback. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify the unverified function still routes to legacy.

## 6. Deferred live acceptance (not part of this coding pass)

For every live checkpoint, log the function, fixture and input, build/revision and package version, app/environment and host build, actual loaded sandbox/bundle or mobile resource and channel, result/error, ordered actions and callbacks, cleanup or persistence, comparison, and pass/fail/blocked status. Record success, error, timeout and unsupported for each applicable operation, explaining any non-applicability. Unsupported paths must be verified as such, not counted as success or assumed from a stub.

- [ ] 6.1 Record accepted Group 14 Fulcrum evidence with actual version/channel and lifecycle results and identify the verified Groups 12–14 app effect, event, and callback-cleanup foundations.
- [ ] 6.2 Coordinate with the iOS and Android tickets and confirm applicable web and mobile capability paths in an authorized Fulcrum environment. Record how candidate identity, exact version, actual channel, host and fallback will be observed for both candidate and complete legacy. Prepare the disposable fixtures in the design.
- [ ] 6.3 In authorized Fulcrum, compare visible dialogs and the approved URL, progress dismissal, and callback counts/order on acceptance, cancel, validation failure and close/reopen; cover failure, timeout and unsupported where applicable.
- [ ] 6.4 In authorized Fulcrum compare an HTTPS/CORS echo, redirect and bounded delay plus missing/error cases, and load synthetic files, forms and records using disposable access and filters. Verify returned body/data, no variable assignment on a failed load, and no extra or wrong-record action after closing or reopening with work pending.
- [ ] 6.5 In authorized Fulcrum use dedicated storage and disposable data to compare get/set, enumeration, removal, isolated clear, and persisted values across fresh editor sessions and applicable origin/host boundaries.
- [ ] 6.6 In authorized Fulcrum compare an approved test extension: open exactly once, send ordinary messages then terminal close, close and reopen records or sessions, and observe supported error/timeout/unsupported paths without cross-session or duplicate effects. Block acceptance if safe cleanup cannot be demonstrated.
- [ ] 6.7 Verify both complete legacy and the candidate preview can be selected on a fresh engine; record actual channels and legacy fallback without replaying an in-flight effect. Summarize accepted and still-legacy functions against the saved evidence.
