# Tasks

## 1. Prerequisites

- [ ] 1.1 Record exact evidence that Group 12 passed its Fulcrum checks and that the Group 08 field lookup and Group 12 record effects foundations are available; do not start implementation without it.
- [ ] 1.2 Identify an authorized candidate-enabled Fulcrum preview and complete legacy comparison; verify the exact package version, selected channel and candidate execution can be observed, or stop before live acceptance.

## 2. Field and form attributes

- [ ] 2.1 Implement an isolated checkpoint for SETFORMATTRIBUTES, SETDESCRIPTION, SETDISABLED, SETHIDDEN, SETLABEL, SETMAXLENGTH, SETMINLENGTH, SETREADONLY and SETREQUIRED; compare actual ordered result arrays, return values and errors with complete legacy through expression evaluation and proxy fixtures.
- [ ] 2.2 Cover supported/unsupported keys in both orders, special and unknown targets, actual field keys, alias behavior, coercions, false/null/omitted values, and one argument versus an explicitly undefined second argument; use raw calls where proxy JSON cannot represent the distinction.
- [ ] 2.3 Add the checkpoint to the existing gates without production activation, run `yarn test:migration-gates`, and verify complete legacy remains available.
- [ ] 2.4 In Fulcrum compare relevant required, hidden, read-only and labeled states during editing and after save/reopen with legacy. Record the exact package version, actual channel, environment, inputs, outputs/errors, results and acceptance before starting checkpoint 3; on failure or unavailable evidence, stop and leave the functions legacy-backed.

## 3. Choices, filters, status and project

- [ ] 3.1 Implement an isolated checkpoint for SETCHOICEFILTER, SETCHOICES, SETPROJECTHIDDEN, SETPROJECTREADONLY, SETSTATUSFILTER, SETSTATUSHIDDEN and SETSTATUSREADONLY; compare ordered effects, target keys, values, returns and errors against complete legacy.
- [ ] 3.2 Cover choice strings, numbers, arrays, objects including null or missing members, unsupported and empty inputs, filters, aliases to special targets, false/null/omitted values and mixed supported/unsupported attributes; verify normalization and serialization match legacy.
- [ ] 3.3 Add this checkpoint to the existing gates without production activation, run `yarn test:migration-gates`, and verify complete legacy remains available.
- [ ] 3.4 In Fulcrum compare choice/status filters and status/project hidden or read-only states during editing and after save/reopen with legacy. Record exact package version, actual channel, environment, inputs, outputs/errors, results and acceptance before starting checkpoint 4; stop and retain legacy on failure or missing evidence.

## 4. Configuration results

- [ ] 4.1 Implement an isolated SETCONFIGURATION checkpoint; compare ordered `configure` result shape, returns and errors against complete legacy, including supported keys surrounding unsupported keys and false, zero, empty string, null and omitted values.
- [ ] 4.2 Add the checkpoint to the existing gates without production activation, run `yarn test:migration-gates`, and verify complete legacy remains available.
- [ ] 4.3 In Fulcrum compare configuration effects applicable to the fixture during editing and after save/reopen with legacy. Record exact package version, actual channel, environment, inputs, outputs/errors, results and acceptance before advancing; stop and retain legacy on failure or missing evidence.

## 5. Accepted rollout

- [ ] 5.1 After every prerequisite and applicable checkpoint is accepted, route only verified functions through the existing hybrid registry; rerun `yarn test:migration-gates` and verify unverified functions still use legacy.
- [ ] 5.2 Verify the released candidate through the actual selected Fulcrum channel against complete legacy and record package version, channel, environment, editing/reopen outcomes and fallback result; correct and revalidate any mismatch before further migration.
