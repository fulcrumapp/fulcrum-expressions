# Design

## Context

The observed `main` revision `5ffd08d5fc93a373fcfa6316e2f84d36827bd0f4` is package `3.7.0`. Its release override list contains only `FALSE`, `PI`, and `TRUE`; the text checkpoint is test-only. As of 2026-12-09 [Group 05's PR #159](https://github.com/fulcrumapp/fulcrum-expressions/pull/159) was open and non-draft, with local gate evidence but no recorded Fulcrum candidate-versus-legacy acceptance. [FLCRM-24560](https://fulcrumapp.atlassian.net/browse/FLCRM-24560) requires Group 05 to pass its Fulcrum checks before this implementation starts. An authorized candidate environment and complete legacy comparator were not identified in the available evidence.

## Goals / Non-Goals

**Goals:** Match the complete legacy runtime's observable behavior, compare against the same host and configuration inputs, and keep each checkpoint independently verifiable.

**Non-goals:** Normalize legacy quirks, replace the host formatter, add release channels, modify the frozen baseline, or authorize a deployment.

## Decisions

- **Change the two reviewed formula behaviors in both channels.** Route `FORMATADDRESS` directly to the typed implementation in hybrid and normalize positional separators in CoffeeScript, keeping the options-object form in both. Reject `NaN` after `TIMEADD` coerces the amount, without changing valid time arithmetic or the host formatter.
- **Reuse the legacy settings owner.** The draft hybrid uses the merged Group 05 configuration overrides and bridge to share the existing CoffeeScript configuration owner. Confirm Group 04 text and Group 05 configuration application acceptance before release; local bridge comparisons do not establish it.
- **Prepare the standard hybrid registry in the draft.** Include all thirteen candidates in the existing hybrid registry and compare the actual built hybrid and complete legacy channels, including strict production compilation, lifecycle and host effects. The existing per-organization selector chooses hybrid when enabled and complete legacy when disabled; do not introduce a flag. Draft wiring and passing local tests do not authorize a release or establish Fulcrum acceptance.
- **Compare date and time behavior rather than standardizing it.** Legacy uses local date construction and parsing; `DATEADD` adds fixed 24-hour increments, which can differ from adding calendar days across daylight saving. Cover short local dates versus offset-bearing strings, valid and invalid results, `TIMEDIFF` wrapping (including equal endpoints), and timestamp formatting. Use explicit process time zones and a controlled clock or explicit dates where appropriate.
- **Keep host formatting precedence and observable options behavior.** Reuse the host boundary and compare its value, locale, and normalized options with complete legacy. Test `Intl` with the host absent and string conversion when both are unavailable. Explicit nulls, `NaN`, default and clamped digits, grouping, `localeMatcher`, and reused option objects are parity risks: the TypeScript body currently returns early for `NaN` and injects `localeMatcher`, unlike CoffeeScript. Let observed legacy behavior guide corrections. Implement `DOLLAR` with legacy coercion, explicit currency and language overrides, and shared defaults rather than substituting raw `Intl`.

## Risks / Trade-offs

- Node's timezone rules and ICU output can differ from the application host. Run local differential cases in multiple time zones and record app-rendered field values and formatter effects separately.
- A release URL, test harness or flag value does not prove which bundle executed. Record the loaded bundle/channel and its version or immutable revision for both candidate and complete legacy. Missing access or inconclusive channel evidence blocks acceptance.

## Migration Plan

Prepare both groups' registry wiring in the draft only when correct shared configuration and host behavior can be demonstrated. Before release, verify prerequisite evidence and base, then accept dates/times before formatting. Run `yarn test:migration-gates` and record the candidate and complete legacy Fulcrum comparison at each checkpoint. Do not release unverified overrides or deploy without authorization. On mismatch or uncertain runtime selection, continue using or roll back to the complete legacy channel and repeat comparisons before advancing.
