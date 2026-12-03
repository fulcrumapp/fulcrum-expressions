## 1. Prerequisite

- [ ] 1.1 Obtain explicit reviewable Group 02 Fulcrum TypeScript acceptance
  from the coordinator covering all required scalar checkpoints, including
  powers/logs, trig and MATH_FUNC; record version, actual channel, comparisons
  and acceptance. A merged PR or legacy-only live channel is insufficient.
- [ ] 1.2 Confirm Group 01 NUM parity and use the verified implementation
  in the candidate dependency closure without assuming release activation.
  Do not begin migration implementation before 1.1.

## 2. Collections checkpoint

- [ ] 2.1 Compare and implement ARRAY, COMPACT, COUNT, COUNTA, COUNTBLANK,
  FIRST, FLATTEN, GROUP, LAST, PLUCK, SORT and UNIQUE against legacy in a
  test-only candidate; audit direct and transitive imports and mixed calls.
- [ ] 2.2 Add focused cases for nested lists, empty/mixed inputs, blanks,
  duplicates, callbacks, ordering, errors and input mutation; run
  `yarn test:migration-gates` and record results.
- [ ] 2.3 Following separate authorization, compare candidate and legacy in
  Fulcrum by recalculating and reopening a mixed/empty record. Record version,
  actual channel and URL, environment, results and observable changes; obtain
  reviewable acceptance before starting checkpoint 3.

## 3. Totals and statistics checkpoint

- [ ] 3.1 Migrate AVERAGE, GCD, LCM, MAX, MAXA, MEDIAN, MIN, MINA, PRODUCT,
  SUM and SUMSQ; verify their distinct coercion, flattening, aliases and
  imported dependencies against legacy.
- [ ] 3.2 Add focused parity cases including nested/empty/mixed inputs,
  duplicates, order, input-array changes, invalid values and errors; run
  `yarn test:migration-gates` and record results.
- [ ] 3.3 Following separate authorization, perform and record the same
  recalculation/reopen comparison and obtain acceptance before checkpoint 4.

## 4. Factorial checkpoint

- [ ] 4.1 Migrate FACT and FACTDOUBLE last, keeping existing cache exports
  array-valued; characterize legacy cache identity, reuse, clearing,
  replacement and runtime lifecycle before choosing wiring.
- [ ] 4.2 Compare factorial values, errors, cache contents, identity and
  reuse/reset across runtime and fresh bundle lifecycles; run
  `yarn test:migration-gates` and record results.
- [ ] 4.3 Following separate authorization, perform and record the same
  recalculation/reopen comparison including observable cache effects where
  accessible, and obtain acceptance.
- [ ] 4.4 Confirm the complete legacy channel remains available and every
  unverified function remains on legacy.
