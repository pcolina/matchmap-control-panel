# Tasks: manage-users

Contract baseline: `matchmap-api` `3ebb8cd`. Check for contract changes before tasks 2 and 3.

## 1. Shared helpers

- [x] 1.1 Move `graphQLErrorCode` from `features/masters/prohibited-word-form.ts` to `core/graphql/graphql-error.ts` and update its imports and spec.
- [x] 1.2 Add a test for `FORBIDDEN` read from `extensions.classification` and from `extensions.code`.

## 2. Data layer

- [x] 2.1 Add `features/users/data/users.query.ts` with the `users` query and its page fields.
- [x] 2.2 Add `features/users/data/create-user.mutation.ts` (`createUser`, returns `user` and `temporaryPassword`).
- [x] 2.3 Add `features/users/data/update-user.mutation.ts` (`updateUser`, input `{ role }` or `{ status }`).

## 3. Navigation

- [x] 3.1 Add `requiredRole` to `NavItem` in `core/nav/nav-items.ts`; set `ADMIN` on the «Usuarios» item.
- [x] 3.2 Filter the nav items by `requiredRole` against `AuthStore` role in the shell; add tests for ADMIN and USER roles.

## 4. Validation

- [x] 4.1 Add `features/users/user-form.ts` with `validateUserEmail` (trim, standard format, at most 254 characters) and `ROLE_OPTIONS` (`ADMIN`, `USER`).
- [x] 4.2 Add `user-form.spec.ts`.

## 5. Components

- [x] 5.1 `users-table/`: p-table with `lazy`, server paging (10, 25, 50), status labels, role inline edit with save and cancel, delete action disabled for `INACTIVE`.
- [x] 5.2 `user-create-dialog/`: email and role fields, «Crear» on the right, close with X or Escape with the discard confirmation when changed.
- [x] 5.3 `temporary-password-dialog/`: shows the password, copy button, notice, closable only by its button (`closable`, `closeOnEscape`, `dismissableMask` off).
- [x] 5.4 `user-deactivate-dialog/`: confirmation with «Cancelar» left and «Eliminar» right, message with `{{ email }}`.
- [x] 5.5 Component specs for each of the above.

## 6. Page

- [x] 6.1 Replace the stub `features/users/pages/users.page.ts` with the list, create, role edit and deactivate flows.
- [x] 6.2 Map API errors to toasts and field marks as in design section 4.
- [x] 6.3 Clear the password signal when the popup closes; do not write it to storage.
- [x] 6.4 `users.page.spec.ts`: create success, `EMAIL_TAKEN`, role save, deactivate, `SELF_CHANGE_NOT_ALLOWED`, `FORBIDDEN`.

## 7. Texts

- [x] 7.1 Add `nav.users` (if missing) and all `users.*` keys with `en` and `es` in `core/i18n/catalogues.ts`.

## 8. Verification

- [x] 8.1 `pnpm test` passes.
- [x] 8.2 `pnpm build` passes.
- [x] 8.3 Prettier check passes on changed files.
- [ ] 8.4 Manual check against the local API: create, role change, deactivate, popup copy, non-admin hides the item.
- [x] 8.5 `openspec validate manage-users --strict` passes before archive.
