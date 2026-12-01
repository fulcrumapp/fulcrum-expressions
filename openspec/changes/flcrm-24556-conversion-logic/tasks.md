## 1. Prerequisite

- [ ] 1.1 Confirm and record reviewable deployed PI, TRUE, and FALSE acceptance
  against legacy, including release, actual channel, values/errors and
  lifecycle/host effects. Do not activate conversion overrides until this is
  accepted.

## 2. Conversion checkpoint

- [x] 2.1 Compare the six functions and their transitive dependencies with
  CoffeeScript, including mixed legacy and TypeScript calls.
- [x] 2.2 Correct NUM, NUMS, N, T, TYPEOF, and EXISTS in a test-only bundle
  while verifying their behavior and dependency closure.
- [x] 2.3 Add focused legacy comparisons for missing values, numeric strings,
  zero/false, arrays, errors and dependency-mediated calls; run
  `yarn test:migration-gates`.
- [ ] 2.4 After first-batch acceptance and separate authorization, enable the six
  conversion candidates for app verification. Compare form preview and record
  editor against legacy and record release, actual channel, results and
  lifecycle/host effects; obtain acceptance before proceeding.

Local evidence: package version 3.3.8, built legacy versus an isolated
test-only hybrid candidate. Migration gates passed, including 909 corpus and
27 focused comparisons for the candidate. The release hybrid still overrides
only PI, TRUE, and FALSE. No deployed channel or application result was observed
for this checkpoint.

## 3. Decision and predicate checkpoints

- [ ] 3.1 Migrate ISBLANK, ISERR, ISERROR, ISLOGICAL, ISNAN, ISNONTEXT,
  ISNUMBER and ISTEXT in bounded checkpoints; add parity cases, run migration
  gates, and record app acceptance before each subsequent checkpoint.
- [ ] 3.2 Migrate AND, COALESCE, ERROR, EXACT, IF, IFERROR, NOT and OR in
  bounded checkpoints; include AND() and implement OR, add parity cases, run
  migration gates, and record app acceptance before each subsequent checkpoint.
- [ ] 3.3 Verify the complete legacy channel remains available and unverified
  functions stay on legacy; resolve any discrepancies before acceptance.
