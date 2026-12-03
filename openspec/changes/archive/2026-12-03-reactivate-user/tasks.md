# Tasks: reactivate-user

Contract baseline: `matchmap-api` at HEAD. Blocked by `align-user-status-with-contract` for the status labels only; the reactivation itself does not depend on it. Approved on 2026-12-03.

## 0. Gate

- [x] 0.1 Get the approval of this change and of `align-user-status-with-contract` before any code.
- [x] 0.2 Re-check `git -C C:\workspace\pablo\matchmap-api log --oneline 6b4630e..HEAD -- contracts/` and stop if it shows changes to `account.graphqls`.

## 1. Data

- [x] 1.1 Verify `features/users/data/update-user.mutation.ts` accepts `{ status }` and returns the `UserSummary` fields needed for the row.

## 2. Table

- [x] 2.1 Write `users-table.spec.ts` cases first and watch them fail: «Reactivar» appears only on `INACTIVE` rows for an `ADMIN` viewer; clicking it emits `reactivate` with the row; the delete action is disabled on the same row until reactivation.
- [x] 2.2 Add the `reactivate` output and the «Reactivar» action in `users-table.ts` and `users-table.html`, with an accessible name from the catalogue.

## 3. Page

- [x] 3.1 Write `users.page.spec.ts` cases first and watch them fail: a successful reactivation calls `updateUser` with `{ status: ACTIVE }` only, updates the row and shows the success toast; `FORBIDDEN` shows the error toast and changes nothing; `NOT_FOUND` shows the error toast and refetches the page.
- [x] 3.2 Implement the `reactivate` handler in `users.page.ts`, updating the row from the response.

## 4. Texts

- [x] 4.1 Add `users.action.reactivate` («Reactivate» / «Reactivar») and the success toast key in `en` and `es` in `core/i18n/catalogues.ts`.
- [x] 4.2 Check that `catalogues.spec.ts` covers the new keys in both languages.

## 5. Verification

- [x] 5.1 `ng test` passes.
- [x] 5.2 `pnpm build` passes.
- [x] 5.3 Prettier passes on the changed files.
- [x] 5.4 `openspec validate reactivate-user --strict` passes.
- [x] 5.5 Checked by the owner against the local API: deactivate an account, reactivate it, the status changes to «Activo» and the delete action comes back.
