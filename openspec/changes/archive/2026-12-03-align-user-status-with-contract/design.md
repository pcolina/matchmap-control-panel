# Design: align-user-status-with-contract

Contract baseline: `matchmap-api` at HEAD, after commit `6b4630e`.

## Decisions

- **Remove, do not map.** `NEW` is removed from the model and the catalogues. The panel does not map any value to `NEW`, and it does not show a label for a status the API no longer returns.
- **Create result.** The table shows the account returned by `createUser`, with its status (`ACTIVE`). No special case.
- **No behaviour change for `INACTIVE`.** Deactivation and reactivation keep their behaviour from `manage-users` and `reactivate-user`.

## Files

- `features/users/users.model.ts`: `USER_STATUSES`, and the `UserStatus` type if it is derived from it.
- `core/i18n/catalogues.ts`: remove `users.status.NEW` in `en` and `es`.
- `features/users/pages/users.page.spec.ts`: the `ana` fixture uses `ACTIVE`.
- `features/users/components/users-table/users-table.spec.ts`: check that no fixture relies on `NEW`.

## Out of scope

- Any other contract change, such as the password reset mutations added after the baseline.
