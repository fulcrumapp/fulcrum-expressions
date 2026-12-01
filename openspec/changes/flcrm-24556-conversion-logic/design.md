## Context

The current revision is 7b5a682 (package 3.3.8). The hybrid entry starts with
the CoffeeScript runtime and explicitly overrides PI, TRUE and FALSE. The
legacy channel remains complete. FLCRM-23108 and its acceptance subtask are
marked done, but the subtask was closed by automation and its comments do not
record the required application comparisons. FLCRM-24307 documents sandbox
selection, not first-batch return-value acceptance.

## Goals / Non-Goals

**Goals:** Preserve legacy behavior across the scoped functions and their
mixed-runtime dependencies, with independently accepted checkpoints.

**Non-Goals:** Deploying, changing flags, retiring legacy, or implementing
Monaco and the separate expression tester.

## Decisions

- Treat observable CoffeeScript behavior as the oracle, not the existing
  TypeScript documentation or implementations. In particular legacy NUM uses
  global `isNaN`, whereas the current TypeScript NUM imports lodash `isNaN`;
  legacy ISBLANK uses underscore.string blank handling. Measure differences
  before adapting TypeScript.
- Keep checkpoints explicit in the existing same-name overlay. Do not expose
  an implementation until its dependency closure and parity are verified.
  EXISTS imports TypeScript ISBLANK and NUMS imports TypeScript NUM, so merely
  leaving ISBLANK off the overlay does not make EXISTS use legacy ISBLANK.
  Match the ISBLANK dependency to the legacy predicates and whitespace rules
  without enabling it as a sandbox override. Test direct and nested calls,
  including legacy functions calling overridden functions.
- Extend the existing normalized contract harness and run all migration gates;
  cover value and error shapes and unmodified functions rather than relying on
  direct unit tests alone. Build the first checkpoint in a temporary test-only
  bundle and compare it to the built legacy channel. Keep the candidate
  registry out of the release entry point.
- Keep checkpoint advancement contingent on recorded deployed app acceptance,
  not a green local suite, a closed Jira status, or a sandbox-selection test.
  Test-only implementation is authorized; the first prerequisite remains
  mandatory before changing the release override set.

## Risks / Trade-offs

- [TypeScript dependency differs from legacy] → Inspect transitive imports and
  compare both directly and through callers; preserve fallback for unverified
  functions.
- [A release or sandbox URL is mistaken for acceptance] → Record the actual
  release identity, channel, values, types, blanks, errors, lifecycle and host
  effects for both form preview and record editor versus legacy.
- [Unverified batch accumulates behind a flag] → Stop before the next checkpoint;
  selection can be rolled back to the complete legacy channel by its owner.

## Migration Plan

1. Implement and locally validate the six conversion functions in a test-only
   bundle; leave the release override set unchanged.
2. Locate reviewable first-batch acceptance evidence or complete authorized
   app checks before enabling the six candidates in a separately authorized
   release. Record conversion checkpoint app acceptance before continuing.
3. Migrate remaining scoped functions, including a new OR implementation, in
   bounded checkpoints, each with full gates and app acceptance.
4. On mismatch, leave the affected function on legacy or roll selection back
   to legacy and correct and revalidate before advancing. Deployment and
   selection changes require separate authorization.

## Open Questions

- Where is the reviewable PI/TRUE/FALSE deployed comparison evidence, including
  release identity, actual selected channel, results, and host/lifecycle effects?
- Which authorized app, organization and release can be used to perform missing
  acceptance checks without altering customer data?
