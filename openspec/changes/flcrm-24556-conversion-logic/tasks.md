## 1. Prerequisite

- [ ] 1.1 Confirm and record reviewable deployed PI, TRUE, and FALSE acceptance
  against legacy, including release, actual channel, values/errors and
  lifecycle/host effects. Do not start migration until this is accepted.

## 2. Conversion checkpoint

- [ ] 2.1 Compare the six functions and their transitive dependencies with
  CoffeeScript, including mixed legacy and TypeScript calls.
- [ ] 2.2 Correct and explicitly enable NUM, NUMS, N, T, TYPEOF, and EXISTS
  only after their behavior and dependency closure are verified.
- [ ] 2.3 Add focused legacy comparisons for missing values, numeric strings,
  zero/false, arrays, errors and dependency-mediated calls; run
  `yarn test:migration-gates`.
- [ ] 2.4 After separately authorized release, compare form preview and record
  editor against legacy and record release, actual channel, results and
  lifecycle/host effects; obtain acceptance before proceeding.

## 3. Decision and predicate checkpoints

- [ ] 3.1 Migrate ISBLANK, ISERR, ISERROR, ISLOGICAL, ISNAN, ISNONTEXT,
  ISNUMBER and ISTEXT in bounded checkpoints; add parity cases, run migration
  gates, and record app acceptance before each subsequent checkpoint.
- [ ] 3.2 Migrate AND, COALESCE, ERROR, EXACT, IF, IFERROR, NOT and OR in
  bounded checkpoints; include AND() and implement OR, add parity cases, run
  migration gates, and record app acceptance before each subsequent checkpoint.
- [ ] 3.3 Verify the complete legacy channel remains available and unverified
  functions stay on legacy; resolve any discrepancies before acceptance.
