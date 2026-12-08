# Tasks

## 1. Prerequisite

- [ ] 1.1 Obtain reviewable Group 03 Fulcrum acceptance for collections, totals/statistics and factorials; record version, actual channel and URL, environment, comparisons and reviewer acceptance. On 2026-12-07 the user authorized starting the first test-only text checkpoint before this acceptance; it remains outstanding.
- [ ] 1.2 Identify a separately authorized Fulcrum candidate/legacy comparison environment and retain its artifact and channel identity; verify the environment actually exercises the TypeScript checkpoint. Do not deploy or alter production selection to obtain it.

## 2. Basic text checkpoint

- [x] 2.1 Audit direct and transitive conversion/list dependencies; implement or correct test-only CHAR, CLEAN, CODE, CONCAT, CONCATENATE, LEN, LOWER, PROPER, STRING, TRIM and UPPER. Verify the isolated strict closure and mixed legacy/candidate callers against the built legacy runtime.
- [x] 2.2 Add focused differential cases for every basic function, Unicode, nested/variadic CONCAT aliases, omitted versus null arguments, and CLEAN results and errors; verify normalized outputs and error shapes against legacy.
- [x] 2.3 Run `yarn test:migration-gates` with the full relevant text comparison matrix, including one-based positions, Unicode, empty search strings, omitted/null inputs, repeated replacements, CONCAT aliases and CLEAN errors. Record the command, version, tested channel and results.
- [ ] 2.4 In an authorized Fulcrum environment compare candidate versus legacy generated labels, messages and values for normal, blank and invalid inputs; record version, actual channel and URL, environment, inputs, results/errors and reviewer acceptance before section 3.

Local evidence (2026-12-07): package 3.5.2; Node 20.20.2, Yarn 1.22.22 and Ruby 3.3.13 via `ASDF_RUBY_VERSION` because the pinned Ruby 3.2.0 was unavailable. `yarn test:migration-gates` passed. The text checkpoint compared a temporary test-only candidate against the built complete legacy bundle: 909 corpus/matrix and 297 focused comparisons passed. The candidate also used locally verified conversion and collections dependencies; neither their local parity nor this run establishes Fulcrum acceptance. The production override registry remains unchanged. No Fulcrum candidate channel, app comparison or reviewer acceptance has been verified.

After rebasing onto the package 3.6.0 release, the same migration gates passed again on 2026-12-07 with the same tool versions and the same 909 corpus/matrix and 297 focused comparisons. This was still an isolated test-only candidate versus the built complete legacy bundle, not a Fulcrum application run.

## 3. Slicing, search, replacement and padding checkpoint

- [ ] 3.1 Implement test-only FIND and REPLACE and validate or correct CONTAINS, LEFT, LPAD, MID, RIGHT, RPAD, SEARCH and SUBSTITUTE. Verify isolated strict typechecking, direct/transitive dependency behavior and mixed calls against legacy.
- [ ] 3.2 Add differential cases for one-based positions, case sensitivity, Unicode, empty needles, omitted versus null arguments, replacement occurrence, regex metacharacters, invalid patterns, padding and errors. Verify against legacy and use bounded subprocess probes for potentially nonterminating cases.
- [ ] 3.3 Run `yarn test:migration-gates` with the full relevant text comparison matrix, including one-based positions, Unicode, empty search strings, omitted/null inputs, repeated replacements, CONCAT aliases and CLEAN errors. Record the command, version, tested channel and results.
- [ ] 3.4 Repeat the authorized Fulcrum comparison of labels, messages and values for normal, blank and invalid inputs; record version, actual channel and URL, environment, inputs, results/errors and reviewer acceptance before section 4.

## 4. Formatting and inspection checkpoint

- [ ] 4.1 Validate or correct test-only FORMAT and INSPECT and verify formatting of primitives, nested values, blanks and invalid inputs against the built legacy browser runtime, including errors.
- [ ] 4.2 Run `yarn test:migration-gates` with the full relevant text comparison matrix, including one-based positions, Unicode, empty search strings, omitted/null inputs, repeated replacements, CONCAT aliases and CLEAN errors. Record the command, version, tested channel and results.
- [ ] 4.3 Repeat the authorized Fulcrum comparison of labels, messages and values for normal, blank and invalid inputs; record version, actual channel and URL, environment, inputs, results/errors and reviewer acceptance.
- [ ] 4.4 Verify all scoped functions and necessary public declarations are covered, the complete legacy channel remains available, and no unverified text function is selected by the release registry.
