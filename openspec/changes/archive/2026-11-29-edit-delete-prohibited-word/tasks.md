# Tasks: edit-delete-prohibited-word

## 0. Contract check

- [x] 0.1 Run `git -C C:\workspace\pablo\matchmap-api log --oneline 1ed551f..HEAD -- contracts/graphql/moderation.graphqls` and confirm no output. If it lists a commit, stop and propose the change before coding (see the design, «Contract baseline»).

## 1. Data and rules

- [x] 1.1 Add `UPDATE_PROHIBITED_WORD_MUTATION` and `UpdateProhibitedWordInput { id, word, category, language, active }` in `src/app/features/masters/data/update-prohibited-word.mutation.ts`, from `updateProhibitedWord` in `contracts/graphql/moderation.graphqls`. The mutation returns `id word category language active`.
- [x] 1.2 Add `DELETE_PROHIBITED_WORD_MUTATION` and `DeleteProhibitedWordInput { id }` in `src/app/features/masters/data/delete-prohibited-word.mutation.ts`, from `deleteProhibitedWord`.
- [x] 1.3 Write `prohibited-word-form.spec.ts` cases first, and watch them fail: `validateProhibitedWord` returns `wordRequired` for a blank word, `required` for a missing category or language, `duplicate` for the same word and language, and `null` for the same word in another language; `findDuplicate` skips `excludedId`; `graphQLErrorCode` returns `extensions.code` and `undefined` otherwise.
- [x] 1.4 Implement `validateProhibitedWord`, the `excludedId` argument of `findDuplicate`, and `graphQLErrorCode` in `src/app/features/masters/prohibited-word-form.ts`. Types: `ProhibitedWordError = 'wordRequired' | 'required' | 'duplicate'`.
- [x] 1.5 Switch the create dialog to `validateProhibitedWord`, keeping its current behaviour. Its spec must still pass unchanged.

## 2. Texts and icons

- [x] 2.1 Add the keys listed in the design (`masters.action.save`, `masters.action.cancel`, `masters.edit.*`, `masters.delete.*`) to `src/app/core/i18n/catalogues.ts`, in `en` and `es`, with `{{ word }}` in `masters.delete.message`.
- [x] 2.2 Check that `catalogues.spec.ts` covers the new keys in both languages.
- [x] 2.3 Add `tablerCheck` to `provideIcons` in `src/app/app.config.ts`.

## 3. Table: inline edit

- [x] 3.1 Write `master-table.spec.ts` cases first, and watch them fail: pressing edit on a row shows the four editable fields with the saved values; cancel restores the row and emits nothing; pressing edit on another row replaces the draft with no message; save emits the draft with the changed values; a filter, sort or page change that hides the edited row clears `editingId`; the actions column shows save and cancel only on the edited row.
- [x] 3.2 Add the `editable` input, the `editingId` model, the internal `draft` signal, and the `save` and `remove` outputs in `master-table.ts`. Keep `create` and the other inputs as they are.
- [x] 3.3 Render the edit row in `master-table.html`: `pInputText` for `word`; `p-select` with `PROHIBITED_CATEGORIES`, `LANGUAGES` and the two active options, each with `appendTo="body"` and an `aria-label` from its column header.
- [x] 3.4 Render the actions column: edit and delete enabled on the other rows; save (`tablerCheck`) and cancel (`tablerX`) on the edited row, with accessible names from the catalogue.
- [x] 3.5 Clear `editingId` after `onFilter`, `onSort` and `onPage`, when the edited id is not in `(filteredValue ?? value).slice(first, first + rows)`.
- [x] 3.6 Add the editing row styles in `master-table.css`: `master-table__row--editing` keeps the 1px accent border of the focus rules and keeps the column widths.

## 4. Delete confirmation

- [x] 4.1 Write `prohibited-word-delete-dialog.spec.ts` first, and watch it fail: the word appears in the message; «Cancelar» and Escape emit `cancelled`; «Eliminar» emits `confirmed`; «Eliminar» is disabled while `deleting` is true.
- [x] 4.2 Create `prohibited-word-delete-dialog` (`.ts`, `.html`, `.css`) with the inputs `target` and `deleting`, and the outputs `confirmed` and `cancelled`. Use `p-dialog` with `closable`, `closeOnEscape` and `draggable`/`resizable` off. «Cancelar» is on the left, «Eliminar» is the primary button on the right.

## 5. Page

- [x] 5.1 Write `masters.page.spec.ts` cases first, and watch them fail: a valid save calls the update with the trimmed word and all four values, refetches, shows the success toast and ends the edit; an invalid save shows the error toast and sends no request; a `DUPLICATE_WORD` rejection shows the duplicate toast and keeps the edit; a confirmed delete calls the delete mutation, shows the success toast and closes the modal; a failed delete shows the error toast and keeps the row; `setProhibitedWordActive` is not used in `src/`.
- [x] 5.2 Add the state `editingId`, `saving`, `deleteTarget` and `deleting` to `masters.page.ts`.
- [x] 5.3 Implement `saveEdit(row)`: build the input from the draft, validate with `validateProhibitedWord` excluding the row's id, run the mutation, and map the result as the design says. Ignore a second save while `saving` is true.
- [x] 5.4 Implement `askDelete(row)`, `confirmDelete()` and the cancel path, with the toasts of the design. Clear `editingId` when the deleted row is the one being edited.
- [x] 5.5 Wire the template: `[editable]`, `[(editingId)]`, `(save)`, `(remove)` on `app-master-table`, and `app-prohibited-word-delete-dialog` inside the `@if (canCreate())` block.

## 6. Verification

- [x] 6.1 Run `pnpm test`; all tests pass.
- [x] 6.2 Run `pnpm build`; it passes.
- [x] 6.3 Run `pnpm exec prettier --check` on the changed files.
- [x] 6.4 Run `openspec validate edit-delete-prohibited-word --strict`.
- [x] 6.5 Manual check in the browser against the running API: edit a word, change category, language and active; a duplicate is refused with its toast; delete asks for confirmation and removes the word; keyboard and mouse focus match the MatchMap rule in table cells and dialogs.

## 7. Open items from earlier changes (not part of this change)

- [x] 7.1 `add-prohibited-word` tasks 4.8 and 5.4. Decision: a `DUPLICATE_WORD` rejection on create shows the `error` toast `masters.create.error.duplicate`, marks the «Palabra» field (`aria-invalid`, red border) until the word changes, and keeps the dialog open. No text is shown under the field. Implemented in `masters.page.ts` (`create`), `prohibited-word-dialog.ts` (`markDuplicate`, `onWordChange`) and their specs.
- [x] 7.2 The masters load error. Decision: the `error` toast `masters.error` is the only message (already shown by `failed()`); the inline `role="alert"` paragraph and its `masters__status--error` style are removed, so the error state renders no text. Implemented in `masters.page.html` and `masters.page.css`.
