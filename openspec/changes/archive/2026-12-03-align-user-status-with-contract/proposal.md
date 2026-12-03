# Proposal: align-user-status-with-contract

## Status

Proposal only. No code until it is approved.

## Why

`matchmap-api` removed the status `NEW` from the contract and the API (commit `6b4630e`, «Remove the status NEW from the contract and the API»). `UserStatus` is now `ACTIVE | INACTIVE`, and an account created by an administrator starts as `ACTIVE`.

The control panel still uses `NEW`: its model, its labels and the create scenario of `manage-users`. It must follow the contract.

## What Changes

- `users.model.ts`: `USER_STATUSES` becomes `['ACTIVE', 'INACTIVE']`.
- `catalogues.ts`: remove `users.status.NEW` in `en` and `es`.
- `user-management` spec:
  - The «Estado» column shows `ACTIVE` as «Activo» and `INACTIVE` as «Inactivo». `NEW` is removed.
  - The create scenario: the new account appears in the table with status «Activo», not «Nuevo».
- Specs and tests that use the `NEW` fixture change it to `ACTIVE`.

## Contract

Checked against `matchmap-api` `contracts/graphql/account.graphqls` at HEAD:

- `enum UserStatus { ACTIVE INACTIVE }`.
- `UpdateUserInput { role?, status? }` with `status` accepting `ACTIVE` and `INACTIVE`.
- `createUser` returns the new account with status `ACTIVE`.

## Capabilities

### Modified

- `user-management`: the status labels and the create result use only `ACTIVE` and `INACTIVE`.
