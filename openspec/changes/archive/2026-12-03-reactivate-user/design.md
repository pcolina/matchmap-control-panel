# Design: reactivate-user

Contract baseline: `matchmap-api` at HEAD, checked against `account.graphqls`. Re-check before coding, because the contract already changed once (see the proposal).

## Decisions

- **No confirmation dialog.** Reactivation restores access and is reversible by deactivating again. The deactivation keeps its confirmation, as in `manage-users`.
- **One mutation.** `updateUser(id, { status: ACTIVE })`. No other field is sent. The role is not changed.
- **Button placement.** The row action for an `INACTIVE` account is «Reactivar», with an accessible name from its i18n key. The delete action stays disabled for `INACTIVE`, as in `manage-users`.
- **Row update.** The row is updated by refetching the current page after the mutation, as the other write actions do.
- **Errors.** `FORBIDDEN` and unknown codes show the error toast and change nothing. `NOT_FOUND` shows the error toast and refetches the page, because the account may have been removed. This refetch is in the shared update path, so it also applies to role changes and deactivation.

## Files

- `features/users/data/update-user.mutation.ts`: already has `{ status }` support in its input type. No change expected; verify.
- `features/users/components/users-table/`: the «Reactivar» action for `INACTIVE` rows, emitting `reactivate`.
- `features/users/pages/users.page.ts` and its template: the `reactivate` handler, the toasts, and the row update.
- `core/i18n/catalogues.ts`: `users.action.reactivate` in `en` (Reactivate) and `es` (Reactivar), plus the success toast key.

## Out of scope

- Any status change other than `INACTIVE` to `ACTIVE` from the panel.
- The `NEW` status drift, which belongs to `align-user-status-with-contract`.
- Password reset (`resetUserPassword`), which is a separate change.
