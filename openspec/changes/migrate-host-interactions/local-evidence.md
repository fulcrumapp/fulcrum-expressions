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
