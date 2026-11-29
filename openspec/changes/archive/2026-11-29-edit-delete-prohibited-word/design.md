# Design: edit-delete-prohibited-word

## Contract baseline

`matchmap-api` commit `1ed551f` («Replace the active toggle with update and delete in the schema»). Checked with `git -C C:\workspace\pablo\matchmap-api log --oneline 1ed551f..HEAD -- contracts/graphql/moderation.graphqls`: no commit after it changes the prohibited word contract. The only later contract commit, `b8c5d51`, changes the account contract.

Used from `contracts/graphql/moderation.graphqls`:

- `updateProhibitedWord(id: ID!, word: String!, category: ProhibitedCategory!, language: String!, active: Boolean!): ProhibitedWord!`. `active` is required, so every save sends the active value of the row.
- `deleteProhibitedWord(id: ID!): Boolean!`.
- `setProhibitedWordActive` is gone. The panel must not use it.

Errors, checked in `matchmap-api` (`ModerationExceptionResolver`): a GraphQL error carries `extensions.code` with `DUPLICATE_WORD`, `VALIDATION_FAILED` (plus `extensions.field`) or `FORBIDDEN`. The panel reads `extensions.code`. The duplicate key is normalized word + language for create and update (commit `5f28989`, migration `V10`), which matches the agreed rule. The `DUPLICATE_WORD` message text still says «in this category»; the panel does not show it.

## Routes

No change.

## Data

### Mutations

New files in `src/app/features/masters/data/`:

- `update-prohibited-word.mutation.ts`: `UPDATE_PROHIBITED_WORD_MUTATION` with variables `$id: ID!`, `$word`, `$category`, `$language`, `$active`, returning `id word category language active`. Interface `UpdateProhibitedWordInput { id, word, category, language, active }`.
- `delete-prohibited-word.mutation.ts`: `DELETE_PROHIBITED_WORD_MUTATION` with `$id: ID!`, returning `deleteProhibitedWord(id: $id)`. Interface `DeleteProhibitedWordInput { id }`.

Both calls use Apollo `mutate` with `refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }]` and `awaitRefetchQueries: true`, as the create change does.

### Validation

`src/app/features/masters/prohibited-word-form.ts` gets one shared pure function, used by the create dialog and by the inline edit:

- `validateProhibitedWord(input: { word: string; category: string | null; language: string | null }, words: readonly ProhibitedWordRecord[], excludedId?: string): ProhibitedWordError | null`, where `ProhibitedWordError = 'wordRequired' | 'required' | 'duplicate'`.
- Order: empty word after trim → `wordRequired`; missing category or language → `required`; `findDuplicate` over `words` skipping `excludedId` → `duplicate`.
- `findDuplicate` keeps its current behaviour (same normalized word, same language, category ignored) and gains the `excludedId` argument.

Each error maps to an existing key: `masters.create.error.wordRequired`, `masters.create.error.required`, `masters.create.error.duplicate`. These keys keep their `create` names in this change; a rename is not worth it now.

### Error mapping

New helper in `prohibited-word-form.ts`: `graphQLErrorCode(error: unknown): string | undefined`, which reads `error.graphQLErrors[0].extensions.code` when present and returns `undefined` otherwise. Apollo's `ApolloError` exposes `graphQLErrors`.

## Components

### Master table (`master-table`)

The table stays generic. Inline edit applies only when the master is editable.

- New input `editable: boolean`, default `false`. The page passes `true` for «Palabras prohibidas».
- New model `editingId: string | null`, default `null`, two-way bound by the page. The page owns it, so it can clear it after a successful save.
- New internal signal `draft: MasterRow | null`. Pressing edit sets `editingId` to the row id and `draft` to a copy of the row. Changing the draft does not touch the source rows.
- Outputs: `save: MasterRow` (emits the draft) and `remove: MasterRow` (emits the row). The existing `create` output stays.
- Actions column, when `editable`:
  - Row not being edited: edit (`tablerPencil`) and delete (`tablerTrash`) buttons, both enabled.
  - Row being edited: save (`tablerCheck`, `masters.action.save`) and cancel (`tablerX`, `masters.action.cancel`) buttons. The delete button of that row is not shown.
- Editing body row, column by column:
  - `word`: `pInputText`.
  - `category`: `p-select` with `PROHIBITED_CATEGORIES`, `appendTo="body"`.
  - `language`: `p-select` with `LANGUAGES`, `appendTo="body"`.
  - `active`: `p-select` with two options, `true` → `masters.active.yes` and `false` → `masters.active.no`, `appendTo="body"`.
  - Each control has an `aria-label` from its column header.
- Cancel sets `editingId` to `null` without emitting.
- The filter, sort and page events of `p-table` (`onFilter`, `onSort`, `onPage`) do not clear the edit by themselves. After each of them the table checks whether the edited row is still on the current page: it takes `(filteredValue ?? value).slice(first, first + rows)` and, when the edited id is not there, sets `editingId` to `null`. This keeps the rule of the spec, which discards the edit only when the row leaves the view.
- Save and cancel buttons are not disabled while the save runs in this change. A double click sends two updates, so the page ignores `save` while `saving` is true (see the page).
- Table styles: the editing cells keep the table column widths. The editing row uses the same `master-table__row` class and an extra `master-table__row--editing` class for the border only.

### Delete confirmation (`prohibited-word-delete-dialog`)

New component `src/app/features/masters/components/prohibited-word-delete-dialog/`, with `.ts`, `.html`, `.css` and `.spec.ts`, following the confirmation dialog of the create modal:

- Inputs: `target: ProhibitedWordRecord | null`, `deleting: boolean`.
- Outputs: `confirmed` and `cancelled`.
- Visible when `target` is not `null`. Uses `p-dialog` with `[modal]="true"`, `[closable]="false"`, `[closeOnEscape]="false"`, `[draggable]="false"`, `[resizable]="false"`. `(keydown.escape)` on the content emits `cancelled`.
- Title `masters.delete.title`. Text `masters.delete.message` with the word as interpolation parameter (`{{ word }}`), so the word is shown as text, not in the key.
- Footer: «Cancelar» (`masters.delete.cancel`, secondary, left) and «Eliminar» (`masters.delete.confirm`, primary, right, `[loading]="deleting"`, `[disabled]="deleting"`). The footer is aligned to the right, with «Cancelar» first in the DOM so it sits on the left.

### Page (`masters.page`)

- New state: `editingId = signal<string | null>(null)`, `saving = signal(false)`, `deleteTarget = signal<ProhibitedWordRecord | null>(null)`, `deleting = signal(false)`.
- Template: `<app-master-table [editable]="canCreate()" [(editingId)]="editingId" (save)="saveEdit($event)" (remove)="askDelete($event)" ...>`, and `<app-prohibited-word-delete-dialog [target]="deleteTarget()" [deleting]="deleting()" (confirmed)="confirmDelete()" (cancelled)="deleteTarget.set(null)" />` inside the same `@if (canCreate())` block as the create dialog.
- `saveEdit(row: MasterRow)`:
  1. Builds the input with `String(row['word']).trim()`, `String(row['category'])`, `String(row['language'])`, `row['active'] === true`, and `id` from `row['id']`.
  2. Runs `validateProhibitedWord` against `existingWords()` with `excludedId` = `id`. On error, shows the error toast and returns; `editingId` stays.
  3. Sets `saving` true, calls the update mutation. On success: `NotificationStore.show('info', 'masters.edit.success')`, `editingId.set(null)`. On error: if `graphQLErrorCode(error) === 'DUPLICATE_WORD'`, shows `masters.create.error.duplicate` as an error toast; otherwise `masters.edit.error.generic`. `editingId` stays.
  4. `saving` is reset in `finally`. While `saving` is true, `saveEdit` returns at once.
- `askDelete(row: MasterRow)`: sets `deleteTarget` to the matching `ProhibitedWordRecord` from `existingWords()` (found by `id`).
- `confirmDelete()`:
  1. Sets `deleting` true, calls the delete mutation with the target id.
  2. On success: `masters.delete.success` info toast, `deleteTarget.set(null)`, and `editingId.set(null)` when the edited row is the deleted one.
  3. On error: `masters.delete.error.generic` error toast and `deleteTarget.set(null)`, so the modal closes and the row stays in the table.
  4. `deleting` is reset in `finally`.
- The existing create flow does not change.

### Icons

`tablerCheck` is new: add it to `provideIcons` in `src/app/app.config.ts`. `tablerX`, `tablerPencil`, `tablerTrash` and `tablerPlus` are already registered.

## Behaviour

- Edit on a row with a saved value: the row shows the four fields with saved values.
- Save with an invalid row: error toast, the row stays editable, no request.
- Save with a valid row: request; on success the row shows the new values from the refetched list and the edit ends.
- A duplicate rejected by the API shows the duplicate toast, and the row stays editable with its values.
- Cancel and opening another row: the draft is dropped without any message.
- Delete: the modal opens; «Cancelar» and Escape close it without a request. «Eliminar» runs the request; the modal stays open until the request ends, then closes.
- The delete does not change `editingId` unless the deleted row is the one being edited.

## Texts

New keys in `core/i18n/catalogues.ts`, in `en` and `es`:

- `masters.action.save`: «Save» / «Guardar».
- `masters.action.cancel`: «Cancel» / «Cancelar».
- `masters.edit.success`: «Prohibited word updated» / «Palabra prohibida actualizada».
- `masters.edit.error.generic`: «The word could not be updated» / «No se pudo actualizar la palabra».
- `masters.delete.title`: «Delete prohibited word?» / «¿Eliminar palabra prohibida?».
- `masters.delete.message`: «The word "{{ word }}" will be removed from the list» / «La palabra «{{ word }}» se eliminará de la lista».
- `masters.delete.cancel`: «Cancel» / «Cancelar».
- `masters.delete.confirm`: «Delete» / «Eliminar».
- `masters.delete.success`: «Prohibited word deleted» / «Palabra prohibida eliminada».
- `masters.delete.error.generic`: «The word could not be deleted» / «No se pudo eliminar la palabra».

Existing keys reused: `masters.action.edit`, `masters.action.delete`, `masters.active.yes`, `masters.active.no`, `masters.column.*`, `masters.create.error.*`.

## Tests

- `prohibited-word-form.spec.ts`:
  - `validateProhibitedWord` returns `wordRequired` for a blank word, `required` for a missing category or language, `duplicate` for the same word and language, and `null` for the same word in another language.
  - `findDuplicate` skips `excludedId`, so an unchanged row is not a duplicate of itself.
  - `graphQLErrorCode` returns the code from `extensions` and `undefined` for any other error.
- `master-table.spec.ts`:
  - Pressing edit shows the four editable fields with the saved values.
  - Cancel restores the row and emits nothing.
  - Pressing edit on another row replaces the draft without a message.
  - Save emits the draft with the changed values.
  - Filter, sort or page change that hides the edited row clears `editingId`.
  - The actions column shows save and cancel on the edited row only.
- `prohibited-word-delete-dialog.spec.ts`: the word appears in the message, «Cancelar» and Escape emit `cancelled`, «Eliminar» emits `confirmed`, the confirm button is disabled while `deleting`.
- `masters.page.spec.ts`:
  - A valid save calls the update with the trimmed word and all four values, refetches, shows the success toast and ends the edit.
  - An invalid save shows the error toast and sends no request.
  - A `DUPLICATE_WORD` rejection shows the duplicate toast and keeps the edit.
  - A confirmed delete calls the delete mutation, shows the success toast and closes the modal.
  - A failed delete shows the error toast and keeps the row.
  - `setProhibitedWordActive` is not used anywhere in `src/`.

## Open points

- **Edit and the create dialog share validation**, so the duplicate rule is in one function. If the API later returns other codes (for example `VALIDATION_FAILED` on word length), they show the generic edit error toast. The `field` extension is not used in this change.
- **Inline role="alert" for the master load error** (`masters.page.html`) still conflicts with the toast rule in `CLAUDE.md`. It is outside this change and stays as it is until its own decision.
- **Manual checks** of the inline row with the keyboard and the mouse (focus styles of the selects in a table cell, and clipping of the selects inside the table) are not done yet. They are part of the tasks.
