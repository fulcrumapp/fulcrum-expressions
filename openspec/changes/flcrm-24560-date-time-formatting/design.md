# Design

## Context

The observed `main` revision `5ffd08d5fc93a373fcfa6316e2f84d36827bd0f4` is package `3.7.0`. Its release override list contains only `FALSE`, `PI`, and `TRUE`; the text checkpoint is test-only. As of 2026-12-09 [Group 05's PR #159](https://github.com/fulcrumapp/fulcrum-expressions/pull/159) was open and non-draft, with local gate evidence but no recorded Fulcrum candidate-versus-legacy acceptance. [FLCRM-24560](https://fulcrumapp.atlassian.net/browse/FLCRM-24560) requires Group 05 to pass its Fulcrum checks before this implementation starts. An authorized candidate environment and complete legacy comparator were not identified in the available evidence.

## Goals / Non-Goals

**Goals:** Match the complete legacy runtime's observable behavior, compare against the same host and configuration inputs, and keep each checkpoint independently verifiable.

**Non-goals:** Normalize legacy quirks, replace the host formatter, add release channels, modify the frozen baseline, or authorize a deployment.

## Decisions

- **Use accepted shared settings and text behavior.** Confirm Group 04's verified text behavior and Group 05's accepted configuration dependency are available on the intended base. Reuse that settings owner and its lifecycle rather than duplicating defaults or cherry-picking an unaccepted bridge.
- **Extend the existing test-only checkpoint pattern.** Apply only the current checkpoint's overrides on top of the complete legacy runtime and already accepted dependencies. Compare with complete legacy using the shared adapter and an isolated strict TypeScript closure. A successful local comparison does not establish Fulcrum acceptance or change the release override list.
- **Compare date and time behavior rather than standardizing it.** Legacy uses local date construction and parsing; `DATEADD` adds fixed 24-hour increments, which can differ from adding calendar days across daylight saving. Cover short local dates versus offset-bearing strings, valid and invalid results, `TIMEDIFF` wrapping (including equal endpoints), and timestamp formatting. Use explicit process time zones and a controlled clock or explicit dates where appropriate.
- **Keep host formatting precedence and observable options behavior.** Reuse the host boundary and compare its value, locale, and normalized options with complete legacy. Test `Intl` with the host absent and string conversion when both are unavailable. Explicit nulls, `NaN`, default and clamped digits, grouping, `localeMatcher`, and reused option objects are parity risks: the TypeScript body currently returns early for `NaN` and injects `localeMatcher`, unlike CoffeeScript. Let observed legacy behavior guide corrections. Implement `DOLLAR` with legacy coercion, explicit currency and language overrides, and shared defaults rather than substituting raw `Intl`.

## Risks / Trade-offs

- Node's timezone rules and ICU output can differ from the application host. Run local differential cases in multiple time zones and record app-rendered field values and formatter effects separately.
- A release URL, test harness or flag value does not prove which bundle executed. Record the loaded bundle/channel and its version or immutable revision for both candidate and complete legacy. Missing access or inconclusive channel evidence blocks acceptance.

## Migration Plan

Verify prerequisite evidence and base, then build and validate dates/times before beginning formatting. Run `yarn test:migration-gates` and record the candidate and complete legacy Fulcrum comparison at each checkpoint. Keep the normal hybrid override list unchanged until a checkpoint is accepted and activation is authorized. On mismatch or uncertain runtime selection, continue using or roll back to the complete legacy channel and repeat comparisons before advancing.
