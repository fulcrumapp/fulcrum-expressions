# Design

## Context

Fulcrum selects a legacy or hybrid sandbox per organization. The repository builds both against the same CoffeeScript runtime; only registered same-name functions differ. This change concerns registration, not changes to Rails selection or readiness for deployment.

## Goals / Non-Goals

**Goals:** Make the four scoped groups available through the normal hybrid bundle, preserve observable CoffeeScript behavior, and provide channel-wide rollback.

**Non-Goals:** Enable Group 01 globals, add another flag, alter targeting, deploy, or claim application acceptance from local results.

## Decisions

- Extend the existing registry rather than creating a parallel candidate channel or per-group routing. This keeps the current flag and makes the activation scope explicit. Verified conversion logic can be reused internally without replacing Group 01 globals.
- Bridge TypeScript configuration to the original CoffeeScript lifecycle before installing overrides. A second TypeScript state store would diverge from legacy consumers; shared state preserves merge, replacement, reset, defaults, and identity. Factorials likewise use the runtime's existing array-valued cache globals rather than a second private cache.
- Verify exact override membership and complete exports on the built bundle, then compare observable results, errors, lifecycle, and aliases against complete legacy. These checks cover what ships without assuming successful Fulcrum execution.

## Risks / Trade-offs

- Already-enabled organizations receive the entire new batch after deployment. There is no group-level rollback; switch affected organizations to legacy through the flag and reload the editor.
- Startup fallback only handles initialization failure. A running sandbox returning wrong results needs operator rollback.
- Local complete-snapshot checks exercise the sandbox, not the host producer. At authoring time the [Fulcrum context-snapshot fix](https://github.com/fulcrumapp/fulcrum/commit/3a5fc84c05590c104fef626a6e6e4515f0c64f39) is still branch-only. Do not claim record or organization isolation without live host evidence.

## Migration Plan

1. Review the registry, legacy compatibility, and local parity evidence. This change does not authorize deployment or flag changes.
2. In a separately authorized Fulcrum environment, identify the deployed revision and both channels, exercise the four groups and Group 05 record and organization transitions, and verify startup fallback separately from flag-off rollback.
3. If incorrect results are observed after release, select complete legacy for affected organizations and reopen or reload the editor before correction and revalidation.
