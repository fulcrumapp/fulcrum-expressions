# Design

## Context

Source inspected: `fulcrumapp/fulcrum-expressions` `main` at `e029437bd52e047442dcb1ee157c665d87b53fdb`, package `3.10.1`. This identifies the local source, not a package deployed to Fulcrum. None of the three functions is registered in the standard hybrid override list.

On 2026-12-17, [Group 09 (FLCRM-24563)](https://fulcrumapp.atlassian.net/browse/FLCRM-24563) was In Review. Its open [PR #164](https://github.com/fulcrumapp/fulcrum-expressions/pull/164) explicitly records that Fulcrum geometry checks were not run and that Group 08 acceptance is itself outstanding. Jira lists Groups [01](https://fulcrumapp.atlassian.net/browse/FLCRM-24556) and [03](https://fulcrumapp.atlassian.net/browse/FLCRM-24558) as Done; their source behavior informs the design, but their status is not evidence that Group 09 passed.

## Goals / Non-Goals

**Goals:** Preserve observable compatibility and verify candidates independently of standard routing.

**Non-Goals:** Normalize bounds or fix historical quirks, change the random distribution intentionally, enable an unverified runtime, or deploy.

## Decisions

- **Use the legacy random source and conversion semantics.** CoffeeScript uses `Math.random()`; the current TypeScript `RAND` and `RANDBETWEEN` instead use a browser crypto helper. Use `Math.random()` at call time for these candidates rather than adapting the tests to two unrelated sources. Reuse TypeScript `NUM`, whose source follows legacy `isNaN` then `parseFloat`. Preserve the existing `ceil` formula: for ordinary integer bounds, an exact-zero draw can produce `low - 1`. Do not replace it with `floor` arithmetic or sort the bounds.
- **Preserve collection shape and shuffle order under the same draws.** Legacy applies `Utils.toArray` (`Array.prototype.slice.call`) to the first argument and then uses Underscore shuffle. The TypeScript implementation instead recursively flattens variadic inputs and uses Lodash shuffle. Mirror legacy shallow conversion and the pinned shuffle's sequence behavior rather than treating both shuffle algorithms as interchangeable. Include extra arguments, invalid inputs, nested references, and original collection identity in the comparison.
- **Separate candidate invocation from released routing.** Use an isolated checkpoint for the initial comparison rather than registering the candidates in `createFunctionOverrides`. Feed both implementations identical finite draw streams, fail on extra or unused draws, and restore any overridden random source even when invocation throws. Test the shipped routing separately from candidate parity.

## Risks / Trade-offs

- Random tests can pass by chance: use identical streams for exact parity and live randomness only for range and multiplicity checks.
- Configured channel or a release tag can differ from what a client actually loads: record both loaded runtime identity and actual channel directly for candidate and complete legacy. No Fulcrum version, channel, or results were observed for this change; live acceptance is outstanding.

## Migration Plan

The user explicitly authorized isolated candidate preparation before Group 09 Fulcrum acceptance; this exception does not imply acceptance. After reviewable Group 09 acceptance, local gates, and authorized Fulcrum checks pass, the verified overrides can enter standard hybrid routing; retain the complete independent legacy channel for rollback. Neither isolated preparation nor local test success authorizes deployment.

## Verification Evidence

On 2026-12-17, local source revision `9bf5ac8` (package `@fulcrumapp/fulcrum-expressions` `3.10.1`) passed `yarn test:migration-gates` using Node `20.20.2`, Yarn `1.22.22`, and installed Ruby `3.4.13` via `ASDF_RUBY_VERSION`. The local complete legacy bundle and isolated candidate matched for controlled random sequences, bounds and coercion, shuffle order and multiplicity, input preservation, and conversion errors. The test confirmed the standard hybrid override map excludes all three names and checked representative calls against the locally built legacy channel. These are local build channels, not observed Fulcrum deployments.

No Fulcrum candidate or comparator package version, actual channel, or result has been observed. Group 09 acceptance and this batch's live checks remain open; no activation, deployment, or release has been performed.
