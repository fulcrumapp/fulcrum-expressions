# Group 07 expression context checkpoints

The Group 07 app/device and user/record checkpoints are separate test-only
candidates. Neither is registered in the standard hybrid runtime. All Group 07
functions, including `MODE`, still run on legacy in the standard channels.

The candidate uses the Group 05 configuration bridge. In the web host source at
`fulcrumapp/fulcrum` commit `5bb5667c26ddb5ae995992c39dc12e05fb731480`,
`ExpressionEngineGlobals` derives device, platform, and application details from
the user agent, and the record editor supplies record altitude. The Expressions
proxy applies only supplied keys; the local test uses complete snapshots with
explicit nulls to represent a change of record or organization. This is not
evidence that a deployed host or mobile application sends those snapshots.

## App/device evidence

On 2026-12-14, package version 3.8.1 based on commit
`0e0d08409a5575a76e9a91c2f2a24f981d934da2` plus this checkpoint's changes
passed `yarn test:migration-gates` with Node 20.20.2, Yarn 1.22.22,
and Ruby 3.3.13. This was the pre-rebase run, not the current package version.

On 2026-12-15, the gates passed again on package version 3.9.0 at source
revision `472417aa95fd704d9a5e402605370226dd43c966`, with Node 20.20.2,
Yarn 1.22.22, Ruby 3.4.5, and `TZ=America/Los_Angeles`. This revision precedes
the documentation-only evidence update.

The local comparisons used the built complete legacy bundle and
a temporary test-only candidate bundle, not a deployed Fulcrum channel. They
evaluated 21 expressions across five consecutive simulated contexts, including
defaults, iOS, Android, web, record altitude, missing fields, reopen, null
separators and legacy falsy configuration values.

## User/record evidence

On 2026-12-15, `yarn test:migration-gates` passed on package version 3.9.0
at source revision `328a1a3aaeaffaf2153c9d4f633ddab9aaa2c4c1` with Node
20.20.2, Yarn 1.22.22, Ruby 3.4.5, and `TZ=America/Los_Angeles`.
The comparison ran 17 expressions across nine simulated contexts against
the built complete legacy bundle and a separate test-only user/record bundle.
It covered all 14 candidate functions, including view/edit/unset modes, new
and existing records, nested repeatable IDs and one-based indexes, exact
role matching, status values versus labels, and explicit clearing on reopen.

`MODE` reads the existing runtime value set by `SETMODE`, independent of
`ISNEW`/`ISUPDATE`. The test explicitly supplies replacement snapshots and
sets mode; it does not prove that web or mobile delivers either on context
changes. Legacy `prepare` also retains prior status labels when a new form
omits a choice in the same runtime. The isolated candidate retains that legacy
behavior; live acceptance must check whether the host replaces the runtime or
refreshes the mappings on a form or organization switch.

## Remaining acceptance

Group 06 Fulcrum checks and its Group 04/05 prerequisites remain unverified.
Before activating or accepting Group 07, verify the loaded version and actual
channel in an authorized environment and compare against complete legacy on web
and mobile. Exercise new and existing records, nested repeatables, roles,
status names and values, IDs, indexes, reopen and organization switch; record
inputs, outputs, errors, versions, channels and acceptance. Verify the host
supplies fresh complete snapshots and leave unverified functions on legacy.
