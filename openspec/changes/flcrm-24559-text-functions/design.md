# Design

## Context

See the proposal for motivation and the text-expression-parity spec for the contract. `functions.coffee` is the behavioral oracle. `migration/function-overrides.ts` currently selects only PI, TRUE and FALSE, while the conversion and collections candidates are assembled separately for test-only comparison. The merged Group 03 PR contains only its collections checkpoint; its archived tasks leave application acceptance, totals/statistics and factorials unchecked. Jira's Done status is not evidence that these requirements passed.

The existing `ts-hybrid-rollout` spec describes same-name hybrid overrides for TypeScript implementations, while the current registry explicitly selects a small set. This change does not resolve that existing specification/implementation discrepancy or activate any new override; it preserves the stricter user-directed test-only boundary.

## Goals / Non-Goals

**Goals:** Compare the actual runtime behavior of isolated candidate and complete legacy bundles, including mixed dependency calls and errors. Retain the checkpoint evidence needed to make later acceptance decisions.

**Non-Goals:** Deploying, changing runtime selection or flags, editing Jira, replacing legacy, or treating prior local parity as Fulcrum acceptance.

## Decisions

- Group 03 acceptance must cover its collections, totals/statistics and factorial checkpoints, with release identity, actual candidate channel, environment, comparisons and acceptance recorded. A merged PR or status change alone is insufficient. On 2026-12-07 the user explicitly authorized starting text implementation before this acceptance; this exception permits the first test-only checkpoint and does not mark Group 03 accepted, waive text checkpoint acceptance, or authorize deployment.
- Implement three sequential checkpoints: basic text (CHAR, CLEAN, CODE, CONCAT, CONCATENATE, LEN, LOWER, PROPER, STRING, TRIM, UPPER); slicing/search/replacement/padding (CONTAINS, FIND, LEFT, LPAD, MID, REPLACE, RIGHT, RPAD, SEARCH, SUBSTITUTE); and formatting/inspection (FORMAT, INSPECT). Complete the current checkpoint's local and Fulcrum gates before starting the next. This grouping limits mixed changes and matches the ticket's scope.
- Following the collections checkpoint pattern, compile an explicit strict TypeScript dependency closure and apply test-only candidates in an isolated bundle; compare it with the built complete legacy bundle through the same runtime adapter. Audit direct and transitive imports: CONCATENATE uses ARRAY and CHAR/position logic depends on conversion. Reuse verified conversion and list behavior but do not assume test-only dependencies have been released or accepted. Exercise interactions with both legacy and candidate callers; supplement runtime comparisons if normalization hides errors, identity, or mutation.
- Use observed legacy semantics instead of redesigning edge cases. CLEAN defaults nullish values to empty text before calling `replace`, but non-string values can throw; CONCAT is the legacy CONCATENATE alias. FIND uses the host `indexOf` with a one-based result, while SEARCH case-folds and returns 1 for an empty needle. REPLACE uses one-based positions and requires four arguments. SUBSTITUTE uses a regular expression when replacing all occurrences and a literal index search for a selected occurrence. Compare Unicode as legacy represents it, not by assuming grapheme-aware indexing. Probe dangerous empty-needle and occurrence combinations in a bounded subprocess to detect nontermination safely.
- Include all scoped names in differential and focused coverage, separately observing omitted versus explicit undefined/null, numeric coercion, empty strings, Unicode, regex metacharacters, repeated or overlapping matches, malformed patterns, aliases, and error shapes. Check formatting/inspection of nested and unusual values against the browser bundle, not only a Node implementation of `util`.
- Run `yarn test:migration-gates` for each checkpoint. A green local run is not app acceptance. Separately authorized application verification must identify a real candidate-enabled artifact and complete legacy comparator, selected channel and URL, environment, version, labels/messages/text values, inputs, errors, reviewer and acceptance. If that environment or authorization does not exist, stop at the checkpoint; do not activate or deploy candidates to obtain it.

## Risks / Trade-offs

- [Local candidate imports differ from global legacy dependencies] Audit and compare the actual dependency closure and mixed runtime calls.
- [A green gate or Jira Done state is mistaken for acceptance] Require recorded, reviewable real-app comparisons and explicit acceptance.
- [Legacy replacement edge cases can hang or throw] Use bounded isolated probes and compare errors without swallowing them.
- [Existing rollout spec and registry differ] Preserve the current registry and surface the discrepancy; resolve policy separately rather than silently expanding this migration.

## Migration Plan

1. Track and obtain accepted Group 03 Fulcrum evidence; the user authorized starting the first test-only text checkpoint while it remains outstanding.
2. Implement and locally validate each checkpoint in order; record its app acceptance before the next checkpoint. Any missing evidence or mismatch blocks progression.
3. Keep the legacy artifact and registry unchanged. If a separately authorized application comparison fails, the responsible operator returns selection to complete legacy and repeats validation after correction.

## Open Questions

- Which authorized environment and candidate artifact can exercise each test-only checkpoint in Fulcrum alongside complete legacy without changing production selection?
