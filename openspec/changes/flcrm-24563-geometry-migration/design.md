# Design

## Context

The 18 TypeScript files are placeholders. The matching `functions.coffee` exports delegate to individual Turf modules (`@turf/turf` and every directly used module resolve to 6.5.0 in the frozen install). This change follows the repository's isolated checkpoint pattern; the standard hybrid override registry is not the test harness.

[FLCRM-24563](https://fulcrumapp.atlassian.net/browse/FLCRM-24563) says, “Wait for Group 08 to pass its Fulcrum checks so geometry reads are stable.” Group 08 is [FLCRM-24566](https://fulcrumapp.atlassian.net/browse/FLCRM-24566), In Progress at intake; its [PR #163](https://github.com/fulcrumapp/fulcrum-expressions/pull/163) reports its Fulcrum checks were not run. The [planning spike](https://fulcrumapp.atlassian.net/browse/FLCRM-24309) also requires previous-group app checks before advancing. Prepare independently on `main` for draft review only; do not activate, deploy, or mark either group's live acceptance passed.

## Goals / Non-Goals

- Compare the isolated implementations to the independently built complete legacy bundle, including returns, errors and input effects beyond serialized outputs.
- No Turf upgrade, new geometry algorithm, location-read changes, `SETGEOMETRY` change, or production-routing change.

## Decisions

- Wrap the same small Turf modules rather than the aggregate entry point or reimplementing spatial algorithms. Pass only the arguments the CoffeeScript wrappers forward: final-bearing and concavity options are forwarded, but centroid and nearest-point extra options are ignored. Do not normalize nulls, errors, or coordinates.
- Preserve runtime behavior where Turf's declarations are incomplete: single-feature buffering can return undefined, and a geometry collection can produce a collection of successful buffers. Constructors may share input members; `convex` writes its default concavity into supplied options, while `tag` and nearest-point clone features. Parity checks compare observable input effects and reference sharing, not just JSON.
- Use separately compiled test-only overrides and real browser bundles. Reuse existing geometry corpus/matrix inputs, supplemented with focused fixtures for holes, boundary contacts, multi-geometries, empty/error outcomes and options reuse. Do not use test-only results to infer which bundle a Fulcrum client loaded.

## Risks / Trade-offs

- Runtime/type mismatch can hide a legitimate empty result or incorrectly broaden a wrapper. Preserve the external signatures where possible and verify any corrections against the actual Turf contract.
- A green local checkpoint can establish implementation parity without proving the app has selected the candidate. Keep all geometry overrides out of the standard release until prerequisite and live evidence are available.

## Migration Plan

Prepare constructors and shapes, measurements and locations, and spatial predicates and joins separately. Run `yarn test:migration-gates` and record the package version, actual locally built channels, and differential results at each checkpoint before starting the next local checkpoint. After Group 08 acceptance, repeat the comparisons in an authorized Fulcrum environment with the candidate and complete legacy, recording the actual version, channel and outcome before advancing live. If anything is unverified or differs, retain complete legacy and do not enable the affected overrides.
