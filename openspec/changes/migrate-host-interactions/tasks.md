# Tasks

## 1. Implementation prerequisites

- [ ] 1.1 Before any implementation, record accepted Group 14 Fulcrum evidence with actual version/channel and lifecycle results and identify the verified Groups 12–14 app effect, event, and callback-cleanup foundations. Do not proceed while any required evidence is missing.
- [ ] 1.2 Coordinate with the iOS and Android tickets and confirm applicable web and mobile capability paths in an authorized Fulcrum environment. Record how candidate identity, exact version, actual channel, host and fallback will be observed for both candidate and complete legacy. Prepare the disposable fixtures in the design; if either comparison channel or required host is unavailable, leave the gate open.

For every checkpoint, log the function, fixture and input, build/revision and package version, app/environment and host build, actual loaded sandbox/bundle or mobile resource and channel, result/error, ordered actions and callbacks, cleanup or persistence, comparison, and pass/fail/blocked status. Record success, error, timeout and unsupported for each applicable operation, explaining any non-applicability. Unsupported paths must be verified as such, not counted as success or assumed from a stub. Stop on mismatch or missing evidence before starting the next checkpoint.

## 2. UI: ALERT, CONFIRM, MESSAGEBOX, OPENURL, PROGRESS, PROMPT

- [ ] 2.1 Isolate and correct the UI bodies. Compare ordered result arrays, raw returns/errors and exact JSON payloads: overloads, missing and falsy values, button/default/input conversion, URL encoding and non-string rejection, progress show/replace/dismiss, and event versus calculation restrictions.
- [ ] 2.2 Through the scripted host and proxy, compare the dialog validation/error/reopen sequence, omitted callback, cancellation and missing hook, callback result/order, and concurrent, duplicate and late completions without duplicate user effects. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify the shipping hybrid still uses legacy for the group.
- [ ] 2.3 In authorized Fulcrum, compare visible dialogs and the approved URL, progress dismissal, and callback counts/order on acceptance, cancel, validation failure and close/reopen; cover failure, timeout and unsupported where applicable. Record and accept the evidence before checkpoint 2 of the migration (requests/loaders).

## 3. Requests and loaders: REQUEST, LOADFILE, LOADFORM, LOADRECORDS

- [ ] 3.1 Implement the four stubs in isolation. Compare `REQUEST` defaults, mutations, headers, partial URL escapes and query assembly, redirect flag and JSON versus string body against captured legacy transport payloads. Compare loader selectors/defaults/order/filter/pagination and pass-through result shapes; check reference-file text, JSON, inert JS export, malformed data, and assignment after callback with truthy and falsy callback returns.
- [ ] 3.2 Verify the real runtime/proxy completion envelopes, error and null slots, absent hooks, timeout and delayed or out-of-order delivery, duplicate or unknown IDs, and callback-generated effects. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify the unverified functions still route to legacy.
- [ ] 3.3 In authorized Fulcrum compare an HTTPS/CORS echo, redirect and bounded delay plus missing/error cases, and load synthetic files, forms and records using disposable access and filters. Verify returned body/data, no variable assignment on a failed load, and no extra or wrong-record action after closing or reopening with work pending. Record and accept the evidence before storage.

## 4. Storage: STORAGE

- [ ] 4.1 Isolate the storage body and compare browser selection, stable fallback facade, native `default` scope and ignored scope argument, `length`, index zero, numeric and empty keys, null and falsy values, missing hooks, and backend errors without switching stores. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify shipping routing is unchanged.
- [ ] 4.2 In authorized Fulcrum use dedicated storage and disposable data to compare get/set, enumeration, removal, isolated clear, and persisted values across fresh editor sessions and applicable origin/host boundaries. Record actual capabilities and outcomes, and accept the evidence before extension.

## 5. Extension: OPENEXTENSION

- [ ] 5.1 Implement the stub in isolation against the existing extension session/dispatch contract. Compare validation, session ID allocation, serialized option/result fields and exact event delivery; probe interleaved sessions, unknown IDs, ordinary versus terminal messages, duplicate close, late messages, close without delivery, and a throwing or reentrant callback. Add this coverage to the migration gates, run `yarn test:migration-gates`, and verify the unverified function still routes to legacy.
- [ ] 5.2 In authorized Fulcrum compare an approved test extension: open exactly once, send ordinary messages then terminal close, close and reopen records or sessions, and observe supported error/timeout/unsupported paths without cross-session or duplicate effects. Record handler retirement and final outcomes; block acceptance if safe cleanup cannot be demonstrated.
- [ ] 5.3 Verify both complete legacy and the candidate preview can be selected on a fresh engine; record actual channels and legacy fallback without replaying an in-flight effect. Summarize eligible and still-legacy functions against the saved evidence. Do not change shipping routing or deploy as part of this plan.
