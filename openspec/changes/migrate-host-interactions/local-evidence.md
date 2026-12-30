# Local evidence

Channel for every entry: **local only**. An isolated candidate bundle and the built `dist/legacy/expressions.js` run in Node VMs, driven through `expressions-proxy.coffee` with scripted host completions. No Fulcrum app, browser, device, deployed sandbox or real transport was used. Nothing here is acceptance; tasks in section 6 stay open.

Environment: package 3.13.1, Node 20.20.2, `yarn test:migration-gates`. The pinned Ruby 3.2.0 was not installed, so type generation used Ruby 3.3.13 through `ASDF_RUBY_VERSION`; `ts/api.ts` regenerated identically.

Each checkpoint is recorded against the commit that adds its entry.

## Checkpoint 1: UI

- Fixtures: `test/host-ui-checkpoint.test.js` with `test/variables.json`; fresh VM per scenario and runtime.
- Comparison: candidate output equals legacy for effects, dialogs, validation reopen, earlier-form completion, missing hook and calculation restrictions, including raw host payload strings.
- Gates: `yarn test:migration-gates` exit 0.
- Routing: the six names are absent from `migration/function-overrides.ts`.

Gaps, shared with legacy and reproduced by the candidate:

- A duplicate or unknown callback ID throws a `TypeError` out of the proxy. The user callback does not run again, but there is no handled error.
- A completion that arrives after another form is prepared still runs the earlier callback in the new session. Wrong-record safety is **not** established.
- With no `messageBox` hook, a `validate` function that keeps returning a string would recurse without end. This was not executed.
- `PROGRESS`, `ALERT` and `OPENURL` only emit results; no app consumption was observed.

## Checkpoint 2: requests and loaders

- Fixtures: `test/host-loaders-checkpoint.test.js`; synthetic text, JSON and JavaScript reference files and empty record and form results.
- Comparison: candidate output equals legacy for raw `httpRequest`, `loadFile`, `loadRecords` and `loadForm` payload strings, validation errors, out-of-order, nested, duplicate, unknown and earlier-form completions, malformed files, missing hooks and calculation restrictions.
- Gates: `yarn test:migration-gates` exit 0.
- Routing: the four names are absent from `migration/function-overrides.ts`.

Gaps:

- **`LOADFILE` differs from legacy and must stay on legacy.** Legacy runs a `.js` reference file with a direct `eval` inside `functions.coffee`, so the file can read that module's private bindings (`encodeUrl`, `qs` and others). The candidate uses an indirect `eval`, so it sees only runtime globals. The test asserts this difference. Whether customer files rely on those bindings is unknown.
- Malformed `.json` or `.js` data throws out of the completion with no user callback, in both.
- Duplicate, unknown and earlier-form completions behave as recorded for checkpoint 1.
- A timeout was exercised only as a host-reported error. Neither implementation has its own timeout.
- The candidate serializes `followRedirect`; the browser proxy's `httpRequest` command deletes it. Real transport, redirects and CORS were not exercised.

## Checkpoint 3: storage

- Fixtures: `test/host-storage-checkpoint.test.js`; an in-memory scripted native store and a fake `localStorage`.
- Comparison: candidate output and hook calls equal legacy for the `default` scope, edge keys and values, facade shape, a throwing write, a fresh session over the same store, missing hooks, browser selection and calculation restrictions.
- Gates: `yarn test:migration-gates` exit 0.
- Routing: `STORAGE` is absent from `migration/function-overrides.ts`.

Gaps: the browser proxy registers no storage hooks, so native behavior is scripted only. Real `localStorage` origin boundaries, quotas and persistence across app restarts were not exercised.

## Checkpoint 4: extension

- Fixtures: `test/host-extension-checkpoint.test.js`; scripted `extension-message` events.
- Comparison: candidate output equals legacy for validation, serialized `open-extension` values, interleaved delivery, unknown and late messages, terminal closure, the earlier-form case and calculation restrictions.
- Gates: `yarn test:migration-gates` exit 0.
- Routing: `OPENEXTENSION` is absent from `migration/function-overrides.ts`.

**Cleanup is not safe in legacy, so `OPENEXTENSION` must stay on legacy.** The candidate reproduces each case:

- A handler that throws during a terminal message stays registered and receives the next one.
- A handler that re-enters during a terminal message runs twice.
- A handler is registered before serialization, so an unserializable `data` value throws and leaves it registered.
- Handlers survive preparing another form, so a message can reach an earlier record's callback.
- A session that never receives `close` is never retired.

No extension was opened in an app.

## Status after local implementation

All twelve functions stay on CoffeeScript in the shipping bundle. None is accepted. Beyond the deferred live evidence, `LOADFILE` (script scope) and `OPENEXTENSION` (cleanup) have local findings that need a decision before either can be considered. The lifecycle gaps under checkpoint 1 also apply to every callback-based function.
