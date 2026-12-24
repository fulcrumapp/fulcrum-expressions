# Design

## Context

See the proposal for motivation and the capability spec for the contract. At main `5fa0e5003256cd133c23076bd5842b3df29ad2fa`, `functions.coffee` appends ordered `update-element` and `configure` results; `expressions-proxy.coffee` returns runtime results to its host but does not itself apply them. Host application consumption and reopen behavior are not established by this repository and require Fulcrum checks.

All 17 scoped TypeScript files have bodies, not proof of parity. In particular, SETFORMATTRIBUTES returns at an unsupported key instead of continuing and uses undefined rather than argument count to choose the one-argument form; SETHIDDEN, SETREADONLY, and SETREQUIRED treat false as null; SETCONFIGURATION does the same for all falsy values. SETCHOICES has distinct null/undefined conversion guards that need edge-case comparison. None of the 17 is included in `migration/function-overrides.ts` on this baseline. Group 08 checkpoint code exists on main, but its application acceptance and Group 12's acceptance are not established here; do not treat plans or unmerged work as accepted foundations.

The existing `ts-hybrid-rollout` spec describes same-name selection broadly, while this baseline's actual production registry is explicitly constructed. Do not infer activation from a TypeScript body; this change adds a group-specific acceptance contract without claiming to resolve that broader spec/implementation discrepancy.

## Goals / Non-Goals

**Goals:**

- Exercise actual expression evaluation and proxy result arrays against complete legacy, then establish host-visible parity separately.
- Bound each checkpoint so failed or unavailable evidence prevents progression.

**Non-Goals:**

- Redesigning result payloads, form settings, host consumption, or release selection.
- Claiming this planning change implements, deploys, or accepts any checkpoint.

## Decisions

- Build test-only candidates with the existing `withContextCheckpoint` and proxy fixtures, comparing complete ordered results, values, errors and runtime identity rather than only direct TypeScript calls. Direct unit tests alone miss form preparation and proxy transport; retain targeted raw calls when needed to distinguish argument count or undefined from JSON transport.
- Split into (1) SETFORMATTRIBUTES and eight field setters, (2) seven choices/status/project functions, and (3) SETCONFIGURATION. Checkpoint 2 depends on the shared behavior established in checkpoint 1; each has its own focused fixtures, gate run, and Fulcrum acceptance record. Do not treat the unrelated CONFIG/CONFIGURE bridge as SETCONFIGURATION.
- Use the legacy runtime as the oracle, including ordered supported keys around unknown keys, field key resolution, special targets, JSON serialization, alias behavior and missing versus false/null. Avoid normalizers that erase undefined, order, errors, or serialized representation before asserting them.
- Keep candidates out of the production override registry until the predecessor and the candidate's acceptance are evidenced. Use an authorized candidate-enabled application preview for the live comparison, verify its actual selected channel and candidate execution, and compare the same scenarios to complete legacy; do not infer channel from a flag alone. If such a preview is unavailable, stop at the live gate rather than activating unverified functions.
- Preserve `dist/legacy/expressions.js` and the existing fallback route; following acceptance, activate only verified functions using the existing registry and release process. The application owns selection and fallback; do not add a new flag or routing manifest here.

## Risks / Trade-offs

- [TypeScript dependencies call each other directly] -> Verify the candidate's entire dependency closure and routed functions, so an imported helper cannot silently bypass a comparison or pull unverified functions into production.
- [Proxy output is not host application] -> Check the consumed effects in authorized Fulcrum during editing and after save/reopen, recording the exact package version, actual channel, environment, input, result/error and acceptance.
- [Group 12 and Group 08 prerequisites are not evidenced] -> Verify Group 12 Fulcrum acceptance and usable Group 08 and 12 foundations before implementation. The plan-only PR may proceed without claiming those gates passed.
- [Legacy behavior includes surprising coercions and partial updates] -> Preserve observed legacy behavior instead of normalizing it to a preferred API; retain a complete legacy fallback if checks fail.

## Migration Plan

1. Establish prerequisite evidence and identify an authorized candidate-enabled Fulcrum preview and complete legacy comparison.
2. Implement and verify the field/form checkpoint; run `yarn test:migration-gates`, compare it in Fulcrum, record and accept the evidence before starting the next checkpoint.
3. Repeat for choices/status/project, then configuration results. Each runs the full migration gates and its own edit/reopen comparison.
4. Route only accepted functions in the existing hybrid registry, revalidate the final release, and retain complete legacy for fallback. On mismatch or unavailable evidence, stop and leave the affected functions on legacy; correct and rerun before advancing.
