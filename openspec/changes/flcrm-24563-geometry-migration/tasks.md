# Tasks

## 1. Prerequisite

- [ ] 1.1 Verify Group 08 Fulcrum acceptance with the actual version, channel and results before advancing beyond isolated preparation.

## 2. Constructors and shapes

- [x] 2.1 Prepare the eight isolated candidates and compare GeoJSON, shared members, options, mutations, and empty and invalid inputs against complete legacy.
- [x] 2.2 Run `yarn test:migration-gates` and record the version, local channels and results.
- [ ] 2.3 Compare constructors, buffers, centroids and hulls in an authorized Fulcrum environment against complete legacy; record the version, actual channel and results.

Local checkpoint evidence (2026-12-16): Expressions 3.10.0, Turf 6.5.0, Node
20.20.2, Yarn 1.22.22, Ruby 3.3.13. `yarn test:migration-gates` passed:
33 existing geometry contracts and 47 focused comparisons ran against a
temporary test-only shapes bundle and `dist/legacy/expressions.js` (complete
legacy). Normal hybrid/legacy gates and artifact verification also passed.
This is not a Fulcrum run or evidence of a deployed candidate channel.

## 3. Measurements and locations

- [x] 3.1 Prepare the seven isolated candidates and compare units, options, nearest-point metadata, results, errors, and input effects against complete legacy.
- [x] 3.2 Run `yarn test:migration-gates` and record the version, local channels and results.
- [ ] 3.3 Compare point and line measurements and polygon area in an authorized Fulcrum environment against complete legacy; record the version, actual channel and results.

Local checkpoint evidence (2026-12-16): Expressions 3.10.0 and Turf 6.5.0,
using the same local toolchain. `yarn test:migration-gates` passed with
62 geometry contracts and 90 focused comparisons across the 15 prepared
candidates in the temporary test-only shapes and measurements bundle versus
`dist/legacy/expressions.js`. This includes 29 contracts and 43 focused cases
added by this checkpoint. No Fulcrum version or channel was verified.

## 4. Spatial predicates and joins

- [x] 4.1 Prepare the three isolated candidates and compare boundaries, holes, multi-geometries, tag precedence, and input effects against complete legacy.
- [x] 4.2 Run `yarn test:migration-gates` and record the version, local channels and results.
- [ ] 4.3 Compare point, line, polygon, and empty-map predicates and joins in an authorized Fulcrum environment against complete legacy; record the version, actual channel and results.

Local checkpoint evidence (2026-12-16): Expressions 3.10.0 and Turf 6.5.0.
`yarn test:migration-gates` passed with 74 geometry contracts and 122 focused
comparisons across all 18 candidates in the temporary test-only geometry bundle
versus `dist/legacy/expressions.js`. This includes 12 contracts and 32 focused
cases added by this checkpoint.

## 5. Routing

- [x] 5.1 Verify the standard hybrid still uses legacy for every unverified geometry function and the complete legacy artifact remains independently loadable.
- [ ] 5.2 Once all prerequisite and geometry evidence passes, verify in Fulcrum that only accepted functions are activated and the complete legacy rollback works.

The built standard hybrid and complete legacy bundles loaded independently and
contained identical implementations for all 18 geometry expressions. The
compatibility entry point was byte-identical to the complete legacy bundle.

Live status: **blocked, not run**. Jira says to wait for Group 08's Fulcrum
checks, and [the Group 08 PR](https://github.com/fulcrumapp/fulcrum-expressions/pull/163)
still reports that they were not run. No Fulcrum candidate or legacy version,
actual channel, or geometry comparison result was observed. Do not activate
these candidates until the prerequisite and the point, line, polygon and
empty-map comparisons are verified in Fulcrum.
