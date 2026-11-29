# Design: manage-users

## Contract baseline

`matchmap-api` commit `3ebb8cd`. Before each task that calls the API, check for contract changes with `git -C C:\workspace\pablo\matchmap-api log --oneline 3ebb8cd..HEAD -- contracts/`.

## Context

The control panel has a stub `features/users/pages/users.page.ts` and a «Usuarios» navigation item (`core/nav/nav-items.ts`) that is shown to every profile today. The API exposes the `users` query (paginated on the server) and the mutations `createUser` and `updateUser`. The API rejects non-administrators and self-lockout by itself. The panel must show what the API returns and must not guess the rules.

Two existing pieces are reused: the masters table look and behaviour (`features/masters/components/master-table`, inline edit, filter and paginator), and the dialog patterns (`prohibited-word-delete-dialog`, `prohibited-word-dialog`).

## Decisions

### 1. Visibility by role, not only by profile

The shell spec gates navigation by profile (`allowedProfiles`), and the only profile is `superadmin`. The API role `ADMIN` is what grants the users section. The nav item gets an extra `requiredRole: 'ADMIN'` field. The shell filters the item out unless the role in `AuthStore` is `ADMIN`. This is a change to `control-panel-shell`: a MODIFIED requirement is added to that capability in this change's specs. The profile check stays as it is.

Alternative rejected: map `ADMIN` to the `superadmin` profile. It hides the role rule inside a mapping that does not exist in the API.

### 2. Server-side pagination

The API paginates the users (`page`, `pageSize`). The table uses `p-table` with `[lazy]="true"`, `[totalRecords]="totalItems"`, and `(onLazyLoad)` to call the query with the new `page` and `pageSize`. Page sizes follow the masters options (10, 25, 50). Filters and sorting are not in the API, so they are not offered. The masters table filters client-side; the users table does not.

### 3. Data layer

Under `features/users/data/`:

- `users.query.ts`: `USERS_QUERY($page: Int, $pageSize: Int)` returning `items { id email username role status createdAt }`, `page`, `pageSize`, `totalItems`, `totalPages`.
- `create-user.mutation.ts`: `CREATE_USER_MUTATION($input: CreateUserInput!)` returning `user { ... }` and `temporaryPassword`.
- `update-user.mutation.ts`: `UPDATE_USER_MUTATION($id: ID!, $input: UpdateUserInput!)` returning the `UserSummary`. The role edit sends `{ role }` only. The deactivation sends `{ status: INACTIVE }` only.

Both mutations use `refetchQueries` for `USERS_QUERY` with the current page, so the table shows the server's result. No client cache is written by hand.

### 4. Error mapping

`graphQLErrorCode` already exists in `features/masters/prohibited-word-form.ts`. It is moved to `core/graphql/graphql-error.ts` and imported from both features. The mapping in the users feature:

- `EMAIL_TAKEN` → «Email» field marked invalid and an error toast with `users.error.emailTaken`.
- `VALIDATION_FAILED` with `extensions.field` `email` → «Email» marked invalid and an error toast with `users.error.validation`.
- `SELF_CHANGE_NOT_ALLOWED` → error toast with `users.error.selfChange`.
- `NOT_FOUND` → error toast with `users.error.notFound`.
- `FORBIDDEN` (in `extensions.code` or `extensions.classification`) → error toast with `users.error.forbidden`.
- Any other code → error toast with `users.error.generic`.

Every message is a toast through `NotificationStore`. The field marks are state only.

### 5. Components

Under `features/users/components/`:

- `users-table/`: the table, the role inline edit (dropdown with `ADMIN` and `USER`, save and cancel), the delete action, and the status label. It emits `roleSave`, `deactivate`, `pageChange`. It follows the masters table styles, not its code.
- `user-create-dialog/`: email and role. Validation in `user-form.ts`, a pure module with `validateUserEmail(email)` and `ROLE_OPTIONS`, tested with Vitest like `prohibited-word-form.ts`. Primary «Crear» on the right, cancel control on the left. Escape and X close it, and a change of fields asks for confirmation like the prohibited-word create dialog.
- `temporary-password-dialog/`: shows `temporaryPassword`, a copy button (`navigator.clipboard.writeText` inside try/catch; on failure an error toast), and a notice that the password will not be shown again. `closable="false"`, `closeOnEscape="false"`, `dismissableMask="false"`. Its only close is the explicit button. The password lives in a signal inside the page, cleared when the dialog closes. It is not written to storage, not logged, and not in the URL.
- `user-deactivate-dialog/`: a copy of the delete dialog pattern with the title, the message naming the account, «Cancelar» and «Eliminar» on the right. Its message is an i18n key with `{{ email }}`.

### 6. Page

`features/users/pages/users.page.ts` replaces the stub. It holds signals for `page`, `pageSize`, the query result, the create dialog state, the temporary password, and the deactivation target. It uses the Apollo `watchQuery` for the list and `apollo.mutate` for writes, with `firstValueFrom` as the masters page does.

### 7. Messages and texts

All texts are i18n keys with `en` and `es` in `core/i18n/catalogues.ts`, under `users.*` and `nav.users`. The status and role labels use `users.status.NEW|ACTIVE|INACTIVE` and `users.role.ADMIN|USER`.

## Out of scope in this design

- Reset password: no API operation (issue matchMap-api#67).
- Email delivery of the temporary password.
- Reactivating an `INACTIVE` account.

## Risks

- The temporary password is lost if the administrator closes the popup without copying it. Mitigation: a copy button and a clear notice. Accepted by the user.
- If the API adds reset later, the popup component is reused.

## Tests

- `user-form.spec.ts`: email trim, format, length, role options.
- `users-table.spec.ts`: rows, status labels, server paging events, role inline edit, delete disabled for `INACTIVE`.
- `user-create-dialog.spec.ts`: validation and submit payload.
- `temporary-password-dialog.spec.ts`: no close on Escape or mask, copy button, no storage writes.
- `users.page.spec.ts`: create success shows the popup, `EMAIL_TAKEN` marks the field and toasts, role save, deactivation, `SELF_CHANGE_NOT_ALLOWED` toast.
- `nav-items` / shell spec: the users item is hidden for non-ADMIN roles.
