# Tasks

## 1. Prerequisites and host context

- [ ] 1.1 Record Group 06 and prior prerequisite Fulcrum acceptance with version,
  actual channel and results before Group 07 release or live acceptance.
- [ ] 1.2 Verify web and mobile host context and complete snapshot behavior with
  evidence for organization and record switches.

## 2. App and device checkpoint

- [x] 2.1 Prepare the isolated app/device candidate using shared settings and
  verify complete legacy parity for defaults, device changes and separators.
- [x] 2.2 Run `yarn test:migration-gates` and record package version, local
  channel identity and result without claiming Fulcrum acceptance.
- [ ] 2.3 Compare the authorized candidate and complete legacy in Fulcrum on
  web and mobile; record versions, channels, values and acceptance.

## 3. User and record checkpoint

- [x] 3.1 Implement and verify isolated user/record parity, including a MODE
  counterpart only after its legacy semantics are established.
- [x] 3.2 Run `yarn test:migration-gates` and compare record modes, statuses,
  roles, IDs and repeatable indexes; record version and actual channel.
- [ ] 3.3 Compare new and existing records with nested repeatables in Fulcrum,
  including reopen and organization switch; record outputs and acceptance.

## 4. Integration and fallback

- [ ] 4.1 Enable only verified candidates via the existing hybrid path and
  verify complete legacy remains independently available for rollback.
- [ ] 4.2 Verify all acceptance evidence against the final revision and confirm
  no unverified functions have moved off legacy.

The [checkpoint evidence](../../../docs/app-device-checkpoint.md) covers local
test-only bundles, not live Fulcrum acceptance or activation.
