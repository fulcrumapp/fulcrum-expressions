# Tasks

## 1. Prerequisites

- [ ] 1.1 Record accepted Group 13 Fulcrum checks (version, actual channel, results) and the verification status of Group 11/12 actions; required before any acceptance or activation below.
- [ ] 1.2 Identify authorized Fulcrum environments, disposable records, applicable web/iOS/Android hosts, their timer and cancel support, and whether closing a record destroys or reuses the runtime; record the findings.
- [ ] 1.3 Resolve the `ts-hybrid-rollout` same-name override conflict with acceptance-gated routing before enabling any candidate; verify with strict OpenSpec validation.
- [ ] 1.4 Coordinate with the iOS ([FLCRM-23124](https://fulcrumapp.atlassian.net/browse/FLCRM-23124)) and Android ([FLCRM-23125](https://fulcrumapp.atlassian.net/browse/FLCRM-23125)) owners before any device comparison. For each platform, agree and record: engine lifetime on record close and reopen; handling of pending timers and late callbacks; `prevent-default` on validate and save; field-effect initialization; the bundled legacy and hybrid package versions and `expressions-ts-migration` flag setting; who runs the checks; known platform differences; and any host work that needs its own ticket. An unanswered item leaves that platform unaccepted.

## 2. Events: ON and OFF

- [x] 2.1 Prepare isolated candidates and verify against legacy: argument forms, validation errors, return values, duplicates, all `OFF` forms including the form-level rejection, repeatable targets and calculation rejection.
- [x] 2.2 Verify dispatch parity through the proxy: order, add/remove/throw during dispatch, initialization results, extension messages, and repeated `prepare` or dispatch without added accumulation.
- [x] 2.3 Add the checkpoint to the migration gates, run `yarn test:migration-gates`, and record version, commands, results and legacy fallback.
- [ ] 2.4 After 1.1, 1.2 and, for iOS and Android, 1.4, compare in Fulcrum load, change, validate, save and repeatable events, then close and reopen; record version, actual channel, inputs, results, late/duplicate actions, fallback and acceptance per host.

Local evidence (2026-12-29, not Fulcrum evidence): Expressions 3.13.0, Node
20.20.2, Yarn 1.22.22, Ruby 3.4.13. `yarn test:migration-gates` passed. The
test-only `ON`/`OFF` candidate matched `dist/legacy/expressions.js` in 497
registration and removal observations and 18 proxy dispatch observations.
`dist/hybrid` still runs the legacy `ON` and `OFF`. Legacy `ON` rejects only
unknown `change` targets; `click`, repeatable and media events accept any
target, and the candidate preserves that.

## 3. Timers

- [x] 3.1 Prepare all four timer candidates as one unit and verify against legacy with a scripted host: host requests, IDs, one-shot and interval firing, completion order and missing host support.
- [x] 3.2 Verify cancellation and scope: clear before completion, self-clearing interval, double, unknown and cross-type IDs, completion after repeatable scope changes, stale callback ID, calculation rejection and inference/recognition delays.
- [x] 3.3 Add the checkpoint to the migration gates, run `yarn test:migration-gates`, and record version, commands, results and legacy fallback.
- [ ] 3.4 After 2.4, compare in Fulcrum timers started from load, change, validate, save and repeatable events, cancel them, close with timers pending and reopen the same and another record; record version, actual channel, inputs, results, late/duplicate actions, fallback and acceptance per host.

Local evidence (2026-12-29, not Fulcrum evidence): Expressions 3.13.0, Node
20.20.2, Yarn 1.22.22, Ruby 3.4.13. `yarn test:migration-gates` passed. The
test-only candidates for all four functions matched
`dist/legacy/expressions.js` in 10 scripted host scenarios; `dist/hybrid` still
runs legacy. The candidates use the legacy timer registry, so routing them
later must also call `shareState` with it. Observed in legacy and preserved:

- A completion runs in the current repeatable scope, not the scheduling one.
- Preparing a form again on the same runtime keeps pending timers, which then
  act after the reopen. On a host that reuses the runtime, this blocks
  acceptance under the closed-records requirement.

## 4. Field effects and default cancellation

- [x] 4.1 Implement isolated `APPLYFIELDEFFECTS` and verify against legacy for direct calls and `form.field_effects` initialization: order before script handlers, single registration, conditions, choice values, writes, malformed input, invalid targets and calculation rejection.
- [x] 4.2 Implement isolated `PREVENTDEFAULT` and verify action shape, order, repeated calls, return value and calculation behavior against legacy.
- [x] 4.3 Add the checkpoint to the migration gates, run `yarn test:migration-gates`, and record version, commands, results and legacy fallback.
- [ ] 4.4 After 3.4, compare in Fulcrum effects on load and change, including repeatables, and blocked and allowed validate and save, then close and reopen; record version, actual channel, inputs, results, fallback and acceptance per host.

Local evidence (2026-12-29, not Fulcrum evidence): Expressions 3.13.0, Node
20.20.2, Yarn 1.22.22, Ruby 3.4.13. `yarn test:migration-gates` passed. The
test-only candidates, composed with the `ON`/`OFF` candidates, matched
`dist/legacy/expressions.js` for direct calls and four
`form.field_effects` initialization forms; `dist/hybrid` still runs legacy.
`ts/api.ts` now declares both functions. `PREVENTDEFAULT` emission was compared;
whether a host applies it to validate or save was not observed.

## 5. Routing and final verification

- [ ] 5.1 After 1.3, route only accepted functions and verify by test that every unaccepted function runs legacy.
- [ ] 5.2 On the final revision run `yarn test:migration-gates`, verify complete legacy rollback and record remaining gaps per host.
