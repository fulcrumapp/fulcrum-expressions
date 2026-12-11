# Tasks

## 1. Register and document the rollout

- [x] 1.1 Register the 91 scoped Group 02–05 functions in standard hybrid. Verify exactly 94 overrides, the unchanged export inventory, and legacy-backed Group 01 globals in the built runtimes.
- [x] 1.2 Preserve scalar, collections, and text parity; cover coercion, errors, aliases, and factorial cache reuse, replacement, and clearing with focused comparisons.
- [x] 1.3 Initialize shared configuration before the hybrid overrides are installed. Compare initialization, merge, replacement, reset, getter defaults, and complete context snapshots in the two bundles.
- [x] 1.4 Document whole-sandbox activation, already-enabled organizations, startup fallback, and flag-off rollback in the README and migration roadmap.

## 2. Verify repository behavior

- [x] 2.1 Run `yarn test:migration-gates` against the implementation. The local run at `6877994b6e4b0c5532f3a29c95c48cbdc83834cf` passed 421 unit tests, 921 contract cases per channel, and the focused parity and artifact checks. This is not Fulcrum acceptance.

## 3. Record separate application acceptance

- [ ] 3.1 In a separately authorized Fulcrum environment, record the deployed revision, actual selected channel and URL for flag-on and flag-off organizations, startup fallback behavior, and the result of a deliberate legacy rollback and reload. No deployment or flag change is authorized by this change.
- [ ] 3.2 Compare representative values, errors, and observable effects for all four groups against complete legacy. Record findings from form preview and record editing, including Group 05 locale and settings on open, edit, and reopen across distinct records and organizations, with reviewer acceptance. Verify that the tested host actually supplies the complete context snapshots.
