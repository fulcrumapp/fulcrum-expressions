# Tasks

## 1. Prerequisites

- [ ] 1.1 Record accepted Group 11 Fulcrum checks, including version, actual
  channel and results, before acceptance or activation. The user authorized
  isolated local preparation ahead of this prerequisite.
- [ ] 1.2 Record verified Group 08 field and Group 09 geometry behavior and
  inspect applicable web, iOS and Android host write/save contracts; identify
  an authorized disposable-record environment.
- [ ] 1.3 Resolve the existing `ts-hybrid-rollout` same-name override conflict
  with acceptance-gated routing before enabling any candidate.

## 2. Typed field writes

- [x] 2.1 Implement an isolated `SETVALUE` candidate and compare legacy field
  lookup, conversion, clearing, unknown/system names, unsupported types,
  nested repeatable scopes, errors, input mutation and ordered result payloads.
- [x] 2.2 Run `yarn test:migration-gates`; record version, actual local channels,
  commands and results and verify complete legacy fallback.
- [ ] 2.3 On authorized disposable records compare legacy and candidate writes
  after save and reopen, including nested and sibling fields, extra writes and
  lost data; record actual Fulcrum versions, channels, results and acceptance
  before acceptance of the next checkpoint.

Local evidence (2026-12-23): Expressions 3.12.1, Node 20.20.2, Yarn 1.22.22
and Ruby 3.3.13. `yarn test:migration-gates` passed with a temporary test-only
candidate against `dist/legacy/expressions.js`, including 121 write comparisons
and proxy event effects. Standard hybrid routing remains unchanged; no Fulcrum
channel or persisted-record result was observed.

Final local rerun after aligning runtime field types passed all migration gates
with 145 typed-write comparisons, including a non-repeatable scope key.

## 3. Record setters

- [x] 3.1 Implement and compare `SETASSIGNMENT`, `SETLOCATION`, `SETPROJECT`,
  `SETSTATUS` and `SETGEOMETRY` against legacy for valid, invalid, missing and
  clearing inputs, geometry, mutation and ordered system-field write effects.
- [x] 3.2 Run `yarn test:migration-gates`; record version, actual local channels,
  commands and results and verify complete legacy fallback.
- [ ] 3.3 Compare values, status, project, assignment and geometry on authorized
  disposable records after save and reopen, including extra writes and lost data
  on applicable hosts; record actual versions, channels, results and acceptance
  before acceptance of the next checkpoint.

Local evidence (2026-12-23): Expressions 3.12.1, Node 20.20.2, Yarn 1.22.22
and Ruby 3.3.13. `yarn test:migration-gates` passed; the isolated candidate
matched `dist/legacy/expressions.js` in 51 setter and event/calculation
observations. Runtime wrappers preserve calculation restrictions. No deployed
channel or persisted-record result was observed.

## 4. Save checkpoint

- [x] 4.1 Implement `SAVE` separately and compare multiple writes and saves,
  sequencing, event lifecycle, errors, emitted payloads and extra effects
  against complete legacy.
- [x] 4.2 Run `yarn test:migration-gates`; record version, actual local channels,
  commands and results and verify complete legacy fallback.
- [ ] 4.3 Compare authorized disposable records after save and reopen on applicable
  web and mobile hosts; record actual versions, channels, persisted values,
  extra writes, lost data and acceptance.

Local evidence (2026-12-23): Expressions 3.12.1, Node 20.20.2, Yarn 1.22.22
and Ruby 3.3.13. `yarn test:migration-gates` passed with a temporary test-only
candidate and `dist/legacy/expressions.js`. Event and calculation effects,
repeated saves, return values and an in-memory mock save/reopen comparison
matched. The save comparison exposed legacy push-count return values, now
preserved and retested for the preceding setters as well. A mock host is not
Fulcrum persistence evidence.

## 5. Final routing and acceptance

- [ ] 5.1 Enable only accepted candidates after prerequisites and rollout
  conflict resolution; verify unverified functions still route to legacy.
- [ ] 5.2 Verify complete legacy rollback and final-revision application
  evidence for each checkpoint, including iOS and Android where applicable.
