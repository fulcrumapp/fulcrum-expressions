# App and device migration checkpoint

The Group 07 app/device checkpoint is test-only. It is not registered in the
standard hybrid runtime, and the complete legacy runtime remains available.
`MODE` and all Group 07 user/record functions remain on legacy.

The candidate uses the Group 05 configuration bridge. In the web host source at
`fulcrumapp/fulcrum` commit `5bb5667c26ddb5ae995992c39dc12e05fb731480`,
`ExpressionEngineGlobals` derives device, platform, and application details from
the user agent, and the record editor supplies record altitude. The Expressions
proxy applies only supplied keys; the local test uses complete snapshots with
explicit nulls to represent a change of record or organization. This is not
evidence that a deployed host or mobile application sends those snapshots.

## Local checkpoint evidence

On 2026-12-14, package version 3.8.1 based on commit
`0e0d08409a5575a76e9a91c2f2a24f981d934da2` plus this checkpoint's changes
passed `yarn test:migration-gates` with Node 20.20.2, Yarn 1.22.22,
and Ruby 3.3.13. The local comparison used the built complete legacy bundle and
a temporary test-only candidate bundle, not a deployed Fulcrum channel. It
evaluated 21 expressions across five consecutive simulated contexts, including
defaults, iOS, Android, web, record altitude, missing fields, reopen, null
separators and legacy falsy configuration values.

## Remaining acceptance

Group 06 Fulcrum checks and its Group 04/05 prerequisites remain unverified.
Before activating or accepting Group 07, verify the loaded version and actual
channel in an authorized environment and compare against complete legacy on web
and mobile. Exercise new and existing records, nested repeatables, roles,
status names and values, IDs, indexes, reopen and organization switch; record
inputs, outputs, errors, versions, channels and acceptance. Verify the host
supplies fresh complete snapshots and leave unverified functions on legacy.
