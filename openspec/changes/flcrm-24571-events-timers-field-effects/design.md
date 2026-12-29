# Design

## Context

See [the proposal](proposal.md) for scope. Observations below come from static
inspection of `main` at `a1ffb7c` (package 3.13.0); nothing was executed.

**Legacy events** (`functions.coffee`, `runtime.coffee`)
- Handlers are stored per event and target; form-level handlers use a null
  target. `ON` appends and returns the new count; duplicates are kept.
- `OFF` requires a string target, so form-level removal by callback throws
  `param must be a string`. Removal by callback drops every identical entry.
- Dispatch fixes the handler count at the start: handlers appended during
  dispatch wait for the next one, and removals do not affect the current pass.
  A throwing handler stops the rest.
- The first dispatch or evaluation keeps results captured during initialization.
  Initialization runs once: form field effects, then the script, then the
  internal `extension-message` handler.

**Legacy timers**
- IDs and callbacks live in runtime-side registries; only `setTimeout` is
  requested from the host. Clearing deletes the local entry, the host request
  still completes, and the wrapper ignores it. An interval reschedules before
  running its callback. Without host support both return `undefined`.
- Completion (`finishAsync`) resets results and the calculation flag but does
  not rebuild values or restore the scheduling repeatable scope.

**Legacy effects**
- `APPLYFIELDEFFECTS` registers through `ON`; its callbacks use `FIELDTYPE`,
  `VALUE`, `CHOICEVALUES` and `SETVALUE`. Empty conditions run the actions.
- `PREVENTDEFAULT` appends `{type: 'prevent-default'}`; the host interprets it.

**Existing TypeScript** (not routed by the release registry)

| Function | Observed difference |
| --- | --- |
| `ON` | Rejects `click` on `ButtonField`, returns nothing, differs in argument checks |
| `OFF` | Accepts form-level removal that legacy rejects |
| `SETTIMEOUT` | Gives the host the raw callback, not the guarded wrapper, so clearing cannot stop it; returns `-1` without a host |
| `SETINTERVAL` | Imports the timeout helper, so it runs once and returns a timeout ID |
| `CLEARTIMEOUT`, `CLEARINTERVAL` | Use a registry separate from legacy timers |
| `APPLYFIELDEFFECTS`, `PREVENTDEFAULT` | No counterpart |

**Existing coverage**
- `test/test.coffee` checks only that `APPLYFIELDEFFECTS` registers a handler
  and ignores malformed input; no callback is run and initialization is untested.
- The function matrix covers `ON`/`OFF` argument errors and `SETTIMEOUT`/
  `SETINTERVAL` without a host; `CLEAR*` are listed as limitations.
- `PREVENTDEFAULT` has no test or contract.

**Lifecycle:** the runtime has no close or teardown call. The sandbox proxy's
`prepare` does not clear handlers, timers, pending callbacks, queued results or
the initialization flag. Cleanup therefore depends on how each host discards or
reuses the runtime; that behavior is outside this repository and unverified.

## Goals / Non-Goals

**Goals:** Parity, including legacy quirks, with per-checkpoint fallback and
observable evidence of cleanup.

**Non-Goals:** Fix form-level `OFF`, add a teardown API or change host
protocols, migrate other functions, deploy, or select customer channels.

## Decisions

- **Legacy is the contract.** Wrap or rewrite the TypeScript files so they match
  legacy, including error messages and return values. Alternative: adopt current
  TypeScript semantics; rejected because it changes running scripts.
- **One runtime state.** Candidates register handlers and async callbacks on the
  active runtime and schedule internal calls through the routed function names.
- **Timers move together.** All four share one registry and ID sequence, so they
  are compared, routed and rolled back as a unit.
- **Order: events, timers, effects.** Effects depend on `ON`; `PREVENTDEFAULT`
  is independent but shares the effects checkpoint, per the Jira scope. Reuse
  the Group 11 result, Group 12 record-write and Group 13 form actions.
- **Scripted host test.** Follow `test/context-checkpoint-runtime.js`: load the
  candidate and `dist/legacy` bundles in separate contexts, drive `prepare`,
  `values`, `triggerDataEvent` and `finishAsyncCallback` through the proxy,
  capture host timer requests and complete them in chosen orders. No wall-clock
  waits. Each checkpoint gets a `migration/*-checkpoint.ts`, test and tsconfig,
  appended to `test:contracts:hybrid` so `test:migration-gates` runs it.
  Initialization cases use `form.field_effects` through `prepare`.
- **Cleanup is verified in the host.** A Node test can prove cancellation and
  no added accumulation relative to legacy, not record closure. For each channel
  record whether close destroys or reuses the runtime, then observe. A late or
  duplicate action blocks acceptance even when legacy does the same; a fix then
  needs its own scoped decision.
- **Coordinate platform behavior before device comparisons.**
  [FLCRM-23124](https://fulcrumapp.atlassian.net/browse/FLCRM-23124) (iOS) and
  [FLCRM-23125](https://fulcrumapp.atlassian.net/browse/FLCRM-23125) (Android),
  both Done, describe bundled legacy and hybrid scripts, selected by
  `expressions-ts-migration` when the engine is created. A mobile comparison
  therefore needs an app build that bundles the candidate version, and records
  the loaded script. The tickets do not establish timer cleanup on record close,
  so confirm lifecycle, timer and cancel behavior with each platform's owners.
  Host changes stay outside this change and need their own tickets.
- **Preparation may precede acceptance.** As in earlier groups, isolated
  candidates may be built before Group 13 passes; acceptance and routing may not.

## Risks / Trade-offs

- [Legacy itself leaks on a reusing host] -> Record it, keep legacy routing and
  escalate; this change may then finish with functions unaccepted.
- [Routing `ON`/`SETTIMEOUT` changes internal callers] -> Include script
  initialization, extension messages and inference/recognition delays.
- [Stale completion reaches a new runtime] -> Legacy throws on an unknown
  callback ID; compare it and confirm no record effect.
- [Web, iOS and Android differ] -> Record and accept each separately, with
  differences agreed with the platform owners.
- [`ts-hybrid-rollout` requires same-name overrides, but routing here is gated on
  acceptance] -> Resolve that conflict before enabling any candidate.

## Migration Plan

1. Build and locally gate each checkpoint without changing release routing.
2. Confirm Group 13 passed and Group 11/12 actions are verified, and agree
   platform behavior with the iOS and Android owners.
3. Compare each checkpoint in authorized Fulcrum environments, in order.
4. Route only accepted functions; verify the rest and complete legacy fallback
   on the final revision. On a discrepancy, return the whole checkpoint to legacy.
