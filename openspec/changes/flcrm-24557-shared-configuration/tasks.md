## 1. Prerequisite

- [ ] 1.1 Obtain reviewable Group 04 Fulcrum acceptance covering all scoped checkpoints, actual candidate-enabled version and channel, comparisons and reviewer acceptance. On 2026-12-08 the user authorized starting Group 05 test-only implementation while this remains outstanding; acceptance and deployment are not implied.
- [ ] 1.2 Identify a separately authorized candidate-enabled Fulcrum environment and complete legacy comparator for Group 05; record their artifact and channel identities without deploying or changing production selection.

## 2. Shared configuration checkpoint

- [x] 2.1 Audit legacy configuration consumers, runtime initialization and the TypeScript dependency closure. Characterize legacy defaults, merging, replacement, reset, truthy getter fallback and observable identity or errors.
- [ ] 2.2 Implement one shared lifecycle for CONFIG, CONFIGURE and RESETCONFIG and the nine scoped getters as a single test-only checkpoint, with an isolated strict TypeScript closure and no change to production overrides.
- [ ] 2.3 Add differential retained-state tests for initialization, updates, replacement, reset, missing/falsy values and mixed legacy/TypeScript reads in both directions. Exercise runtime setup and consecutive record and organization contexts, including stale record fields.
- [ ] 2.4 Run `yarn test:migration-gates`; record the exact package version, tested artifact/channel and results. Verify the complete legacy fallback and that unverified functions remain on legacy.

## 3. Application acceptance

- [ ] 3.1 In the authorized Fulcrum environment compare candidate versus legacy locale and record settings on open, edit and reopen across distinct records and organizations. Record version, actual selected channel and URL, environment, inputs, outputs/errors and reviewer acceptance.
- [ ] 3.2 Validate the completed change against its requirements and archive it only after all application evidence and acceptance are complete. If any gate is unavailable or fails, retain legacy and keep the change open.

Planning validation (2026-12-08): `openspec validate flcrm-24557-shared-configuration --strict` passed against creation commit `902febb868d7153959a3c4b89c8940c43f733162` with OpenSpec 1.2.0. All four planning artifacts were present. This validates the proposal's structure, not implementation, migration gates or Fulcrum acceptance.

Audit (2026-12-08): CoffeeScript owns the authoritative configuration object; CONFIGURE merges by default or replaces it, RESETCONFIG replaces it with fresh defaults, and getters use truthy fallback. Runtime setup replaces configuration with the runtime object; legacy functions read it directly and via CONFIG, while FIXED, DOLLAR and FORMATNUMBER depend on locale getters. The TypeScript getters import CONFIG and DEFAULTS, and CONFIGURE imports CONFIG and OVERWRITECONFIG. The shared proxy applies only supplied `globals` and `featureVariables` keys to the reused runtime. A local proxy probe switching from record A (country FR, status A) to B (locale de_DE and ID B, country and status omitted) retained FR and status A. Task 2.2 remains incomplete until the host message semantics and context boundary are confirmed and stale settings can be prevented without changing legacy behavior unsafely.

Partial checkpoint evidence (2026-12-08): package 3.7.0 at `1ede80ce4c1d4e66fe87d0e0c01129c47104a7f0`; Node 20.20.2, Yarn 1.22.22 and Ruby 3.3.13 (`ASDF_RUBY_VERSION`). `yarn test:migration-gates` passed, including 909 corpus/matrix cases and 17 stateful observations comparing a temporary test-only candidate with the built complete legacy bundle. The production override registry remains unchanged. Strict OpenSpec validation passed; this validates artifact structure, not the unfinished lifecycle requirement. The test-only candidate does not fix the omitted host fields identified above, and no Group 04 or Group 05 Fulcrum acceptance has been verified.
