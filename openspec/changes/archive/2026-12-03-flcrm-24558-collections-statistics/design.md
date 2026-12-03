## Context

At commit `9b8fd99e52acfb99b755a11cf9e2d6e9be7a2f00` (package 3.5.0),
`migration/function-overrides.ts` exposes only PI, TRUE and FALSE in the
release hybrid. The Group 01 conversion candidate and Group 02 scalar first
checkpoint are test-only in `migration/conversion-checkpoint.ts` and
`migration/scalar-math-checkpoint.ts`; the combined candidate is exercised
by `test/conversion-checkpoint.test.js`, not selected by the release registry.
The Group 01 NUM implementation uses legacy global `isNaN` followed by
`parseFloat`. Use that verified implementation as the numeric coercion
dependency, while testing it in the actual mixed dependency closure; do not
assume its test-only inclusion means production activation.

The merge of scalar PR #155 and v3.5.0 do not establish Group 02 Fulcrum
TypeScript acceptance: its candidate covers only the first scalar checkpoint,
not powers/logs, trigonometry or MATH_FUNC. The coordinator reports that the
app-check worker cannot access the Project browser canvas and that the live
v3.5.0 registry selects only PI/TRUE/FALSE; scalar results there would exercise
legacy. No candidate-enabled QA runtime or deployment is authorized.
On 2026-12-03 the user explicitly authorized starting implementation before
acceptance. This supersedes only the wait-before-starting collections gate:
keep that candidate test-only and leave statistics and factorials unstarted
until collections Fulcrum acceptance. Group 02 acceptance remains unverified,
and no production override or runtime-selection change is authorized.
Jira FLCRM-24558 and planning spike FLCRM-24309 were unavailable through the local Jira profile; the
forwarded request supplies the scope and gates, not independent ticket proof.

## Goals / Non-Goals

**Goals:** Match observable CoffeeScript behavior, including interaction with
legacy callers, dependencies, input mutation, array ordering, and cache state.
Use three sequential app-accepted checkpoints.

**Non-Goals:** Deploying, changing runtime selection or flags, retiring
legacy, editing Group 02 or its application, or migrating other functions.

## Decisions

- `functions.coffee` is the behavioral oracle; existing TypeScript bodies are
  candidates, not proof of parity. Compare the built legacy and isolated
  candidate bundles through the runtime and directly where runtime
  normalization would hide identity, mutation, errors, or cache effects.
  Preserve the test-only candidate until the appropriate acceptance and
  separate authorization for any release activation.
- Audit imports as well as override names: TS functions call their imported
  dependencies even when those dependencies are not release overrides.
  Cover calls from legacy into overridden functions and the reverse, and
  verify the dependency closure under strict migration type checking. For LCM,
  verify INT/FLOOR and ISNAN semantics independently of Group 02 release
  activation. Unverified helpers must not become public overrides.
- Preserve legacy distinctions rather than choosing a uniform collection
  policy. `ARRAY` delegates to recursive `FLATTEN`, but non-array `FLATTEN`
  returns NO_VALUE, not the baseline TS empty array. `COUNT` accepts only an
  array and compacts only null/undefined before NUM and ISNUMBER; `COUNTA`
  takes all arguments and uses EXISTS; `COUNTBLANK` uses whitespace-aware
  underscore.string blank handling. Test nested empties, choice objects,
  whitespace, zero, false, NaN and missing values.
- `FIRST`/`LAST` use underscore behavior including omitted, zero, negative and
  null counts and scalar/string/empty inputs. `GROUP`, `SORT` and `UNIQUE`
  flatten variadic arguments and optionally consume a trailing function;
  preserve grouping keys, stable ordering, duplicates, callback behavior and
  errors. Baseline TS GROUP has a different signature. Test PLUCK on
  missing properties and nested objects against underscore, not lodash
  assumptions. Capture input arrays before and after each operation,
  including MEDIAN's sort of its derived numbers array.
- AVERAGE uses unary plus, not NUM or a finite-number filter. PRODUCT and GCD
  convert top-level arguments without ARRAY flattening, whereas LCM, MAX,
  MIN, MEDIAN, SUM and SUMSQ flatten first. GCD accepts subsequent zero;
  preserve actual legacy behavior for single, fractional, negative and
  non-finite inputs, without running cases that can hang. MAXA and MINA are
  legacy aliases; check alias behavior as well as results. Preserve `undefined`
  versus NaN, signed zero, infinity and error behavior.
- `functions.coffee` exports MEMOIZED_FACT and MEMOIZED_FACTDOUBLE as arrays;
  `runtime.coffee` exposes non-functions directly on its global, whereas
  `ts/functions/MEMOIZED_FACT*.ts` currently expose callable accessors and
  independent reset helpers. Do not overlay those callable helpers. FACT and
  FACTDOUBLE must use the same observable exported arrays as legacy, including
  writes, reuse, external clearing or replacement where legacy supports it,
  global/reference identity, and reset/reinitialization behavior. Observe
  actual legacy behavior across `resetResults`, runtime setup and fresh bundle
  creation before choosing wiring; do not assume resetting results clears a
  cache. Check whether globals and exports retain old references after a
  replacement, and preserve the observed behavior. Recursion, truncation,
  invalid inputs and cache contents require direct parity tests.
- After each local `yarn test:migration-gates`, compare the deployed candidate
  and complete legacy in an authorized Fulcrum record. Record artifact
  version/identity, actual selected channel and URL, environment, expression
  inputs, values/types/errors and observable record effects before and after
  recalculation and reopening; include mixed and empty values. Identify the
  evidence and reviewer acceptance before the next checkpoint. If missing or
  mismatched, stop; leave or return affected selection to legacy only by an
  authorized owner and rerun checks after correction.

## Risks / Trade-offs

- [Import closure changes behavior before an override is public] Test direct
  and transitive paths and only expose accepted names.
- [A green suite or selected channel is mistaken for app acceptance] Require
  an identifiable TypeScript candidate and actual results versus legacy;
  no app evidence is currently available for the prerequisite.
- [Cache replacement diverges from global references] Compare identity,
  mutations and lifecycle in both bundles and in the host, not just results.

## Migration Plan

1. Track outstanding Group 02 Fulcrum TypeScript acceptance separately; record
   its release, actual channel, coverage and comparison when supplied.
2. Under the user's explicit early-implementation authorization, implement
   only the collection checkpoint in a test-only candidate, add
   parity cases and run migration gates. Obtain separately authorized candidate
   app verification and record accepted evidence before starting statistics.
3. Repeat for totals/statistics; only after acceptance start factorials.
4. Verify factorial cache behavior and app acceptance. Keep the legacy channel
   complete throughout; unverified functions remain legacy.

## Open Questions

- Where is the reviewable Group 02 TypeScript app acceptance covering its
  required checkpoints, including powers/logs, trig and MATH_FUNC?
- Which authorized test environment and candidate release will allow each
  subsequent real-app comparison without altering customer data?

## Collections Checkpoint Evidence

On 2026-12-03, uncommitted checkpoint changes on top of OpenSpec commit
`05a8b92a10d605d21664f5b453b500909c61db7d` (package 3.5.0) passed
`yarn test:migration-gates`. The run used Node 20.20.2, Yarn 1.22.22 and the
available Ruby 3.3.13 via a per-command version override; the repository's
Ruby pin was unavailable and was not changed.

`migration/collections-checkpoint.ts` selects exactly the twelve collection
functions in the isolated bundle built by `test/collections-checkpoint.test.js`.
That bundle also uses Group 01 conversion candidates. It passed 909 baseline
and matrix comparisons and 353 focused comparisons covering nested and sparse
lists, arguments objects, blanks, zero/false, coercion errors, first/last count
shapes, variadic grouping, callback arguments and mutation, duplicate and
stable ordering, property paths, element identity and unchanged input arrays.
Legacy callers of collection/conversion globals were also compared. Existing
scalar candidate parity, public declaration checks and release integrity
passed in the same migration-gates run. Collection operations reuse the
existing underscore helpers with typed module declarations to preserve the
legacy edge cases rather than approximate them with lodash.

The actual tested channel was a temporary, test-only candidate in isolated
VM runtimes versus the built complete legacy bundle, not a deployed Fulcrum
channel. Temporary candidate artifacts were removed after checking. The
production registry remains PI/TRUE/FALSE; totals/statistics and factorial
implementations and array-valued runtime cache exports were not changed.
No deployment, flags, push, PR or merge was performed.

Fulcrum version, selected app channel/URL, recalculated/reopened record results
and observable host effects are not yet verified. Group 02 acceptance and
collections application acceptance remain outstanding. Statistics and
factorials remain unstarted.
