# Proposal: reactivate-user

## Status

Proposal only. No code until it is approved. The contract baseline is `matchmap-api` commit `3ebb8cd`, but the contract changed later (see «Contract drift»), so this proposal re-checks it.

## Why

`manage-users` deactivates accounts but cannot bring them back. The administrator has to do it some other way, or cannot do it at all from the panel.

## What Changes

- In the row of an account with status `INACTIVE`, a «Reactivar» action that calls `updateUser` with `{ status: ACTIVE }`.
- The action is shown only to accounts with the role `ADMIN`, as the rest of the write actions.
- After success, the row shows «Activo» and the delete action is enabled again.
- The status column stays read-only. The only status change in the panel is the one through this action.
- Every message is a toast. Every text is an i18n key with `en` and `es` values.

## Contract

Checked against `matchmap-api` `contracts/graphql/account.graphqls` at HEAD:

- `updateUser(id: ID!, input: UpdateUserInput!): UserSummary!` with `UpdateUserInput { role?, status? }`.
- `UserStatus` is `ACTIVE | INACTIVE`. Reactivation with `status: ACTIVE` is in the contract.
- The API spec `admin-user-management` already defines reactivation: an administrator sets `ACTIVE` on an `INACTIVE` account and gets it back as `ACTIVE`.

## Contract drift (blocks the implementation)

After the baseline, the API removed the status `NEW` (`6b4630e`, «Remove the status NEW from the contract and the API»). `UserStatus` is now `ACTIVE | INACTIVE`, and an account created by an administrator starts as `ACTIVE`.

The shipped `manage-users` code still uses `NEW`:
- `users.model.ts`: `USER_STATUSES = ['NEW', 'ACTIVE', 'INACTIVE']`.
- `catalogues.ts`: `users.status.NEW` («Nuevo» / «New»).
- Its spec: «Estado» shows `NEW` as «Nuevo», and the create scenario expects «Nuevo».

This is a separate change, `align-user-status-with-contract`, and it is not part of this proposal. It should be approved first, because it changes the create scenario of `manage-users`. This proposal does not depend on it for the reactivation action itself.

## Capabilities

### Modified

- `user-management`: the status is still read-only in the table, but the «Reactivar» action changes an `INACTIVE` account to `ACTIVE`.
