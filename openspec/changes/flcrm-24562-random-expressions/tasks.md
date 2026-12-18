# Tasks

## 1. Prerequisite

- [ ] 1.1 Confirm Group 09 Fulcrum acceptance in [FLCRM-24563](https://fulcrumapp.atlassian.net/browse/FLCRM-24563) or [PR #164](https://github.com/fulcrumapp/fulcrum-expressions/pull/164), and record the evidence before live acceptance or activation. The user authorized isolated preparation ahead of this prerequisite; that is not acceptance.

## 2. Isolated candidate and migration gates

- [x] 2.1 Align `RAND` and `RANDBETWEEN` with legacy and add same-sequence parity for range, both integer endpoints, exact zero, coercion, invalid bounds, and draw consumption.
- [x] 2.2 Align `SHUFFLE` with legacy and add same-sequence parity for returned order, duplicates, nested entry identity, input mutation, array-like values, extra arguments, and errors.
- [ ] 2.3 Run `yarn test:migration-gates` with the isolated checkpoint and confirm all three production overrides are absent and complete legacy still loads. Record the source revision, package version, and local results, then sign the implementation milestone.

## 3. Fulcrum acceptance and routing

- [ ] 3.1 In an authorized environment, record the loaded version and actual channel of both runtimes, the observed bounds for real number draws, and the shuffle multiset and source preservation for each. Check that the complete legacy channel remains usable as fallback; an unknown version or channel leaves this task open.
- [ ] 3.2 Register only the accepted candidates in standard hybrid routing. Verify routing and fallback with `yarn test:migration-gates`, record the results, and sign the routing milestone without deploying.
