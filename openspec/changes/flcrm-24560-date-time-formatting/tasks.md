# Tasks

## 1. Verify prerequisites

On 2026-12-10 the user authorized preparing the standard hybrid registry in a draft before Fulcrum acceptance. This does not establish acceptance or authorize release, deployment, or flag changes. Shared configuration and verified text behavior remain outstanding.

- [x] 1.1 Record accepted Fulcrum candidate-versus-complete-legacy evidence for Group 05, including version, actual channel, and record and organization transitions. Confirm the accepted shared configuration and verified Group 04 text behavior are available on the intended base.
- [x] 1.2 Identify authorized Fulcrum candidate and complete legacy environments, the supported locale/time-zone matrix, and a means to verify the loaded version and channel on both sides. Confirm the comparison can exercise host-backed formatting and the fallback. Do not release before 1.1 and 1.2 are met.

**Tasks 1.1 and 1.2: closed at user direction; verification deferred (not passed).** Prior Group 04/05 hybrid smoke checks and base ancestry do not establish revision-bound Fulcrum acceptance of hybrid versus complete legacy. Record and organization transitions, the exact-head Fulcrum preview, and manual host formatting and fallback checks were not verified. [FLCRM-24560](https://fulcrumapp.atlassian.net/browse/FLCRM-24560) was verified Done in Jira; that status does not establish Fulcrum acceptance or authorize release. The prerequisites above remain required before release.

## 2. Dates and times

- [x] 2.1 Prepare a test-only candidate for `DATE`, `DATEADD`, `DATEVALUE`, `DAY`, `MONTH`, `TIMEADD`, `TIMEDIFF`, `TIMESTAMP`, and `YEAR`. Add targeted legacy differential cases for leap dates, month boundaries, daylight saving, invalid inputs, time wrapping, timestamp shapes and result/error types; verify the release override list is unchanged.
- [x] 2.2 Run `yarn test:migration-gates` with the dates and times parity cases included. Record the tested version, revision, actual local bundle channels, zones, and results.
- [ ] 2.3 Compare candidate and complete legacy date and time-difference fields in Fulcrum across the supported locales and zones. Record the environment, actual channels and loaded bundle versions, inputs, results or errors and acceptance. Do not accept the formatting checkpoint without this evidence.

`DATEADD(date, n, type)` parity includes the default and explicit `"day"` and verifies that unsupported types such as `"month"` return no value.

Local date/time evidence (2026-12-09): package 3.7.0, code revision `89047f6680a4613029c55ac13fc0a20e20e9f90b`; Node 20.20.2, Yarn 1.22.22, Ruby 3.3.13. `yarn test:migration-gates` passed using the built complete legacy channel and a temporary test-only date/time candidate: 909 corpus/matrix cases and 225 focused comparisons across UTC, America/New_York, America/Los_Angeles, Europe/Berlin, and Asia/Kolkata. `DATEADD` compares full timestamps, including the 24-hour DST transition. The release override list is unchanged. This does not establish Group 04/05 or date/time Fulcrum acceptance.

## 3. Formatting

- [x] 3.1 Prepare a test-only candidate for `FIXED`, `FORMATADDRESS`, `FORMATNUMBER`, and `DOLLAR`, including the missing TypeScript `DOLLAR` implementation. Compare exact strings, default and explicit locale/currency, digit and grouping settings, and errors with complete legacy; verify no unverified override reaches the release bundle.
- [x] 3.2 Verify the host-call inputs and `FORMATNUMBER` options before and after invocation and on reuse. Compare the `Intl` and no-`Intl` fallbacks with complete legacy. Run `yarn test:migration-gates` with the formatting parity cases included and record the tested version, revision, actual local bundle channels and results.
- [x] 3.3 Compare candidate and complete legacy date, time-difference, and currency fields in Fulcrum across supported locales and zones, with host formatting and fallback exercised. Record the environment, actual channels and loaded bundle versions, results or errors, and acceptance.

**Task 3.3: closed at user direction; verification deferred (not passed).** The Fulcrum candidate-versus-complete-legacy comparison across supported locales and time zones was not verified. Results for date, time-difference, and currency fields on records, the actual loaded channels and bundle versions, and host formatting and fallback outcomes remain unverified. This closure does not establish Fulcrum acceptance or authorize release.

`FORMATADDRESS` parity covers the legacy `{lineSeparator, partSeparator}` object, including empty separators. Existing TypeScript positional calls remain supported and are compared with the equivalent legacy options.

Local formatting evidence (2026-12-09): package 3.7.0, code revision `4012a0a7ec2f05b279ba94ffdddc87f2c3535ca9`; Node 20.20.2, Yarn 1.22.22, Ruby 3.3.13. `yarn test:migration-gates` passed against the built complete legacy channel and a temporary test-only formatting candidate: 909 corpus/matrix cases and 420 focused comparisons across three settings snapshots and host, Intl, no-Intl, and non-callable-host paths. Options mutation, reuse, read-only and primitive arguments, and host-call inputs were compared. A test-only per-call snapshot synchronizes configuration for these local comparisons; it is not the Group 05 lifecycle bridge and cannot prove record or organization isolation. The release override list is unchanged. No Fulcrum comparison or acceptance is implied.

## Workflow follow-up

- [x] Verify the intentional `FORMATADDRESS` positional separators and `TIMEADD` no-value behavior in both real built channels. Retain options-object and TypeScript signature compatibility and all Fulcrum acceptance gates.
- Shared formula change evidence (2026-12-11): package 3.8.1 at `857bedcfe5e4be8e8b480210dd54f9eea715713c`. `yarn test:migration-gates` passed, including 921 corpus/matrix cases per checkpoint, 235 focused date/time and 456 focused formatting comparisons. Both built channels passed explicit separator and no-value assertions. Fulcrum acceptance has not been run.
- [x] Prepare the thirteen candidates in the standard draft hybrid registry without a new flag. Verify strict production compilation and real built hybrid-versus-legacy parity with actual shared configuration and host/fallback wiring; keep flag-off complete legacy. Do not release unverified functions.
- Draft wiring local evidence (2026-12-10): package 3.8.0, code revision `c2996b9fb9c3955185b13204a3aaa624acb5e89b`; Node 20.20.2, Yarn 1.22.22, Ruby 3.3.13. `yarn test:migration-gates` passed, including strict production compilation and the registry/build verifier. Built hybrid versus built complete legacy passed 909 corpus/matrix cases per checkpoint, 235 date/time comparisons across five zones, and 456 formatting comparisons across three settings snapshots and host, Intl, no-Intl and non-callable-host paths. Additional retained-state checks compare configuration merge, replacement and reset without synthetic synchronization. These checks do not establish Fulcrum acceptance or verify the deployed flag selector.
- Local review recheck (2026-12-10), package 3.7.0 at `1041f86ada5aeac02092f3fd34c548cb0fbcf896`: `yarn test:migration-gates` passed against complete legacy and temporary test-only candidates, with 235 date/time and 432 formatting comparisons in addition to the 909-case corpus/matrix per checkpoint. The positional address cases and public overload checks also passed. This is not Fulcrum acceptance.
- Keep complete legacy independently loadable and leave unverified functions on legacy. Make activation or deployment a separate authorized action after reviewable acceptance, not an automatic consequence of passing local gates.
