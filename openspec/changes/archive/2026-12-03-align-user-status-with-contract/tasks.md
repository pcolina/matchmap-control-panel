# Tasks: align-user-status-with-contract

Contract baseline: `matchmap-api` at HEAD, after `6b4630e`. Approved on 2026-12-03.

## 0. Gate

- [x] 0.1 Get the approval of this change before any code.
- [x] 0.2 Re-check `git -C C:\workspace\pablo\matchmap-api log --oneline 6b4630e..HEAD -- contracts/graphql/account.graphqls` and stop if it shows changes.

## 1. Tests first

- [x] 1.1 Update the `users-table.spec.ts` and `users.page.spec.ts` fixtures to `ACTIVE`, and add a case: an `ACTIVE` account shows «Activo».
- [ ] 1.2 Not done: the tests were written after the change, so they were not seen failing first. Run them and watch the label case fail until the catalogue is aligned.

## 2. Model and texts

- [x] 2.1 `users.model.ts`: `USER_STATUSES = ['ACTIVE', 'INACTIVE']`.
- [x] 2.2 `catalogues.ts`: remove `users.status.NEW` in `en` and `es`.
- [x] 2.3 Check that `catalogues.spec.ts` still passes with both languages and no `NEW` key.

## 3. Verification

- [x] 3.1 `ng test` passes.
- [x] 3.2 `pnpm build` passes.
- [x] 3.3 Prettier passes on the changed files.
- [x] 3.4 `openspec validate align-user-status-with-contract --strict` passes.
- [x] 3.5 Grep for `'NEW'` and `users.status.NEW` under `src/` returns nothing.
