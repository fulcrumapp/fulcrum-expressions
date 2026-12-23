# Tasks

## 1. Prerequisites

- [ ] 1.1 Record accepted Group 10 Fulcrum checks, including version, actual
  channel, results and fallback, before application acceptance or activation. The
  [merged PR](https://github.com/fulcrumapp/fulcrum-expressions/pull/166)
  records live acceptance was not run; Jira Done is not acceptance.
- [ ] 1.2 Obtain and record verified Group 07 and 08 field values and record
  modes, and coordinate overlapping checks with
  [FLCRM-24310](https://fulcrumapp.atlassian.net/browse/FLCRM-24310).

## 2. Calculation result checkpoint

- [x] 2.1 Align `GETRESULT`, `SETRESULT` and `ONCE` in an isolated candidate;
  compare read-after-write and final raw and formatted outputs through the
  real evaluator against legacy, including nullish and falsy current values,
  calculation restrictions, and fresh evaluation isolation.
- [x] 2.2 Run `yarn test:migration-gates`, confirm unchanged production
  routing and complete legacy availability, document revision, local package
  version and results, and sign this implementation milestone.
- [ ] 2.3 Compare actual Fulcrum calculation and data event flows against
  complete legacy, including reopen and fallback; record each runtime's
  version, actual channel, values, errors and acceptance before activation.

## 3. Validation and mode checkpoint

- [x] 3.1 Align `INVALID` and `SHOWERRORS`, implement `SETMODE`, and compare
  real evaluator and event behavior against legacy: argument conversion, field
  keys, validation order, messages, visible error states, mode transitions,
  invalid arguments and calculation-only restrictions.
- [x] 3.2 Run `yarn test:migration-gates`, confirm unchanged production
  routing and complete legacy availability, document revision, local package
  version and results, and sign this implementation milestone.
- [ ] 3.3 Compare actual Fulcrum calculation and data event flows against
  complete legacy, including reopen and fallback; record each runtime's
  version, actual channel, values, errors and acceptance before advancing.

## 4. Integration and fallback

- [ ] 4.1 Enable only candidates with recorded passing acceptance in the
  existing hybrid route, run `yarn test:migration-gates`, and verify complete
  legacy remains independently available for rollback.
- [ ] 4.2 Confirm recorded application evidence applies to the final revision,
  unverified functions still use legacy, and all checkpoint results are
  reviewable; sign any routing milestone without deploying.

## Local checkpoint evidence

- Calculation result checkpoint: `ASDF_RUBY_VERSION=3.4.13 yarn
  test:migration-gates` passed on 2026-12-21 against calculation milestone
  `d78b384553fbd8da9ac4f230a7b815bdee1cce44` and was repeated after the
  return-value correction at `1a3bd6337401324739988aeaebb2e468f3d473ac`, package
  `3.12.1`. Comparison used a local test-only candidate over the real legacy
  evaluator and independently built complete legacy; these are not deployed
  Fulcrum channels. Standard hybrid overrides remain absent for the candidates.
  The initial gate attempt failed because the Ruby shim had no selected version;
  the successful run used the installed Ruby 3.4.13.
- Validation and mode checkpoint: `ASDF_RUBY_VERSION=3.4.13 yarn
  test:migration-gates` passed on 2026-12-21 against validation milestone
  `51bbe96c712b7f9ba8d71ad2ead46b459c5fbe7e`, package
  `3.12.1`. The local test-only candidate and independently built complete
  legacy ran through the real evaluator and proxy event path; neither is an
  observed Fulcrum channel. Production hybrid overrides remain absent.
