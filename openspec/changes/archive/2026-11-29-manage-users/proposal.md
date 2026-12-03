# Proposal: manage-users

## Status

Unblocked. The contract baseline is `matchmap-api` commit `3ebb8cd`. Its archived specs `2026-11-29-manage-user-status-and-role` and `2026-11-29-list-users` define the operations used here, including the error codes and the username rule.

## Why

The control panel has no section for users. Staff need to see the accounts, add a user, change a role and deactivate an account without losing the record.

## What Changes

- A new section «Usuarios» in the panel, reached from the sidebar. It lists users with the `users` query, paginated as the API returns them: email, username, role, creation date and status.
- The status is shown as a label: `NEW` as «Nuevo», `ACTIVE` as «Activo», `INACTIVE` as «Inactivo».
- Add user: a modal with the email and the role. The API derives the username from the email and returns a temporary password. The panel shows that password once, in a popup, so the administrator can pass it on. The panel does not store it. The new account has status `NEW`. This display is temporary: it is removed when the email delivery change exists.
- Edit: only the role can be changed, through a single-select dropdown with `ADMIN` and `USER`. Each account has exactly one role. Email, username and the rest stay read-only.
- Delete is logical only. The panel never removes a user record. Confirming «Eliminar» in a modal calls `updateUser` with `status: INACTIVE`. The list keeps the user with the state «Inactivo».
- Every error, warning and notice is a toast. Every text is an i18n key with `en` and `es` values. The write actions need the ADMIN role; the API rejects other accounts with `FORBIDDEN`.

## Contract

Verified against `matchmap-api` at `3ebb8cd`:

- `UserSummary { id, email, username, role, status, createdAt }`, `enum UserStatus { NEW, ACTIVE, INACTIVE }`, `enum UserRole { ADMIN, USER }`.
- `users(page, pageSize): UserPage!` (query). Requires ADMIN.
- `createUser(input: CreateUserInput!): CreatedUser!` with `CreateUserInput { email, role }`. `CreatedUser { user, temporaryPassword }`. The username is generated from the email, as in registration. The new account starts as `NEW`.
- `updateUser(id: ID!, input: UpdateUserInput!): UserSummary!` with `UpdateUserInput { role?, status? }`. `status` accepts `ACTIVE` and `INACTIVE`, never `NEW`.
- Error codes (from the specs): `EMAIL_TAKEN`, `VALIDATION_FAILED` with `extensions.field`, `NOT_FOUND`, `FORBIDDEN` (`extensions.classification` and `extensions.code`), and `SELF_CHANGE_NOT_ALLOWED`.
- Self-protection is in the API: an administrator cannot set their own status to `INACTIVE` or their own role to `USER`. Reactivating themselves is allowed.
- First sign-in: the account changes its password through `changePassword`, which moves `NEW` to `ACTIVE`. This is done by the user, not by the panel.
- An `INACTIVE` account cannot sign in or refresh.

Still missing in the contract text: the error codes appear in the specs, not in the `.graphqls` descriptions. This does not block the UI.

## Capabilities

### New

- `user-management`: the users section, the list with status, add, edit role and logical delete.

## Out of scope

- Reset password. It needs an API operation that does not exist. It will be a separate change.
- Sending the temporary password by email. It is a separate change.
- Physical deletion of a user. The API has no such operation.
- Editing email, username or any field other than the role.
- Changing the password of the signed-in administrator from the panel.
- Subscription plans (only `FREE` exists).
- Reactivating an `INACTIVE` user from the panel. The API allows it, but the request does not ask for it.

## Decisions taken

- Delete is logical: `updateUser` sets `status: INACTIVE`. The record stays.
- Edit changes only the role.
- The temporary password is shown once in a popup after create, and the panel does not store it. The display is temporary, until the email delivery change replaces it.
- The role is a single-select dropdown, because roles are not cumulative.
- Status labels follow the enum names: `NEW`, `ACTIVE`, `INACTIVE`.

## Consequence to accept

- The temporary password is returned once. If the administrator closes the popup without copying it, it cannot be recovered. Until the email change exists, that account has no way in. The popup must make this clear, and the administrator must be able to copy the password.

## Open points

- **Popup for the temporary password.** Design needed: it closes only with an explicit button, it offers a copy button, and it shows that the password will not be shown again.
- **Reactivation.** Confirm it stays out of scope.
- **Sidebar placement.** The proposal assumes a new section «Usuarios» in the sidebar with its own route. The sidebar structure is still to be specified in a change.
