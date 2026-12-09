## Context

The Group 05 scope and motivation are in the proposal. In `functions.coffee`, `Config` starts as a copy of `Defaults`; CONFIGURE mutates it by default or replaces it when merge is false, and RESETCONFIG replaces it with a new defaults copy. Locale getters use truthy fallback. `runtime.coffee` calls `functions.CONFIGURE(@, false)` during `setupValues`, so legacy functions also read record context from that state. `ts/functions/CONFIG.ts` instead has a separate module-local variable, initialized by `ts/functions/index.ts`, and the TypeScript getters import it directly.

The current production registry in `migration/function-overrides.ts` selects only FALSE, PI and TRUE. Group 04 ([FLCRM-24559](https://fulcrumapp.atlassian.net/browse/FLCRM-24559)) has a test-only basic text checkpoint; [its merged PR](https://github.com/fulcrumapp/fulcrum-expressions/pull/158) and its open tasks explicitly say candidate-enabled Fulcrum comparison is unverified. Jira Done and local gates do not establish the prerequisite.

The existing `ts-hybrid-rollout` specification describes same-name hybrid overrides, whereas the current registry explicitly selects a small set. This change does not resolve that pre-existing discrepancy or activate additional production overrides.

## Goals / Non-Goals

**Goals:** Make the scoped configuration functions and getters observe one current state in mixed calls, preserve legacy behavior, and prove record and organization isolation with local and application evidence.

**Non-Goals:** Deploying, changing runtime selection, editing Jira, replacing legacy, migrating later date/formatting/metadata groups, or claiming acceptance from local tests.

## Decisions

- Group 04 acceptance requires reviewable Fulcrum evidence covering its scoped checkpoints, actual candidate channel, version, comparisons and reviewer acceptance. A merged PR or status is not a substitute. On 2026-12-08 the user explicitly authorized starting this test-only implementation before that acceptance; the exception does not establish acceptance or authorize deployment.
- Implement CONFIG, CONFIGURE, RESETCONFIG and all nine getters together as one isolated candidate checkpoint. Bridge TypeScript and legacy to one authoritative configuration lifecycle, including replacement and reset, rather than copying snapshots between two module-local stores. Audit direct and transitive legacy consumers and runtime initialization before choosing the concrete bridge; preserve existing result, error, mutation and object-identity semantics where observable.
- Use the built complete CoffeeScript bundle as the oracle, an explicitly strict TypeScript dependency closure, and test-only overrides. Exercise legacy callers of candidate state and candidate callers of legacy state in both directions. The normal adapter resets before each invocation, so stateful sequences require a harness that retains state across calls and covers runtime setup as well as direct calls.
- Compare initialization, default merge, merge=false replacement, reset, truthy getter fallbacks, missing and falsy fields, and successive record/organization contexts. Do not invent a new fallback or default when legacy differs; characterize legacy behavior first.
- Run `yarn test:migration-gates` and record exact local version, artifact/channel and outcome. Separately compare candidate and complete legacy in an authorized Fulcrum environment on open, edit and reopen across records and organizations, recording version, actual selected channel and URL, inputs, outputs/errors, environment and reviewer acceptance. An empty hybrid registry or isolated candidate does not prove that the app ran the candidate.
- At each full host evaluation boundary, send the complete allowlisted `globals` snapshot, then the complete `featureVariables` snapshot and `customVariables` (use `{}` when empty), before `prepare` and evaluation under the host lock. Materialize legacy defaults for absent scoped configuration values, send null for other absent context fields, preserve explicitly supplied null, and keep same-context partial setter messages partial. This uses existing proxy commands and avoids extending its strict message allowlist.

## Risks / Trade-offs

- [Reassignment leaves another module holding stale state] → Test reset, replacement and mixed calls after each lifecycle transition, not just initial reads.
- [Shared state leaks record or organization settings] → Exercise successive distinct contexts and reopen, including missing values and record-specific fields.
- [Runtime or adapter hides lifecycle differences] → Test both retained-state calls and the actual `setupValues` path against built legacy.
- [No authorized candidate-enabled application environment] → Leave the checkpoint unaccepted; do not activate or deploy merely to obtain evidence.
- [Existing rollout spec and registry differ] → Preserve the registry and surface the discrepancy rather than expanding this change.
- [The host proxy retains omitted context fields] → A proxy probe showed omitted country and status surviving a record switch. The coordinating Fulcrum host session reports that full evaluation now sends complete snapshots before prepare, while same-context direct setters stay partial. Expressions-side integration tests verify proxy behavior for this ordering, including null and defaults; they do not prove every host producer follows the contract.
- [Application behavior remains unverified] → No authorized Group 05 candidate-enabled environment, actual selected channel/version, or candidate-versus-legacy Fulcrum comparison has been verified. Keep production selection unchanged and do not claim acceptance from local tests or the host session's reported implementation.

## Migration Plan

1. Track and obtain accepted Group 04 application evidence; the user authorized starting this test-only implementation while it remains outstanding.
2. Implement the shared lifecycle and getters as one test-only checkpoint, run local parity and migration gates, and retain complete legacy fallback.
3. Obtain separately authorized candidate-versus-legacy Fulcrum evidence. If it fails, keep or return to legacy, correct and revalidate. Archive only after all acceptance requirements are met.

## Open Questions

- Which authorized Fulcrum environment and artifact can exercise the Group 05 candidate alongside complete legacy without changing production selection?
- Has the host producer contract been verified in an authorized candidate-enabled Fulcrum environment across all relevant record and organization transitions? Local proxy integration tests cannot establish application acceptance.
