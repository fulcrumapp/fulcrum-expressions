# Tasks

## 1. Prerequisite

- [ ] 1.1 Verify Group 08 Fulcrum acceptance with the actual version, channel and results before advancing beyond isolated preparation.

## 2. Constructors and shapes

- [ ] 2.1 Prepare the eight isolated candidates and compare GeoJSON, shared members, options, mutations, and empty and invalid inputs against complete legacy.
- [ ] 2.2 Run `yarn test:migration-gates` and record the version, local channels and results.
- [ ] 2.3 Compare constructors, buffers, centroids and hulls in an authorized Fulcrum environment against complete legacy; record the version, actual channel and results.

## 3. Measurements and locations

- [ ] 3.1 Prepare the seven isolated candidates and compare units, options, nearest-point metadata, results, errors, and input effects against complete legacy.
- [ ] 3.2 Run `yarn test:migration-gates` and record the version, local channels and results.
- [ ] 3.3 Compare point and line measurements and polygon area in an authorized Fulcrum environment against complete legacy; record the version, actual channel and results.

## 4. Spatial predicates and joins

- [ ] 4.1 Prepare the three isolated candidates and compare boundaries, holes, multi-geometries, tag precedence, and input effects against complete legacy.
- [ ] 4.2 Run `yarn test:migration-gates` and record the version, local channels and results.
- [ ] 4.3 Compare point, line, polygon, and empty-map predicates and joins in an authorized Fulcrum environment against complete legacy; record the version, actual channel and results.

## 5. Routing

- [ ] 5.1 Verify the standard hybrid still uses legacy for every unverified geometry function and the complete legacy artifact remains independently loadable.
- [ ] 5.2 Once all prerequisite and geometry evidence passes, verify in Fulcrum that only accepted functions are activated and the complete legacy rollback works.
