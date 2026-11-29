# Proposal: edit-delete-prohibited-word

## Status

Ready for review. The contract exists: `matchmap-api` commit `1ed551f` (contract baseline for this change) replaced `setProhibitedWordActive` with `updateProhibitedWord` and added `deleteProhibitedWord`. The API change `edit-prohibited-word` is archived in `matchmap-api`, so the behaviour behind these mutations is decided there. Next gate: the specs.

## Why

The «Palabras prohibidas» master can list and create words, but the edit (pencil) and delete (trash) buttons are still disabled. Staff need to correct a word, change its category or language, activate or deactivate it, and remove it, which completes the create-edit-delete cycle of the master.

## What Changes

- The edit button of «Palabras prohibidas» is enabled. Pressing it turns that row into an editable row, in the table itself, with four fields: «Palabra» (text), «Categoría» (select with the six `ProhibitedCategory` values), «Idioma» (select with `en` and `es`) and «Activo» (select with «Sí» and «No», the same texts as the table column).
- Every field of the row can be changed in one edit, including the category, the language and the active flag.
- The editable row has two icon buttons: save (check) and cancel (X). Save validates the row and calls `updateProhibitedWord` with all four values.
- Cancel restores the row without saving.
- Only one row can be edited at a time. Pressing edit on another row while one is open discards the open row's unsaved values without asking and without any message, then opens the other row.
- Validation on save is the same as on create: «Palabra» is not empty after trimming, «Idioma» and «Categoría» are required, and the pair «Palabra» + «Idioma» is unique among the other loaded words (the row being edited is excluded). Each error is an error toast, as the toast rule in `CLAUDE.md` requires.
- A duplicate rejected by the API (`DUPLICATE_WORD`) is also shown as the duplicate error toast, and the row stays in edit mode.
- The delete button of «Palabras prohibidas» is enabled. Pressing it opens a confirmation modal that names the word, with «Eliminar» as the main action on the right and «Cancelar» on the left. Confirming calls `deleteProhibitedWord`, closes the modal, shows a success toast and refreshes the table. A failed delete shows an error toast and keeps the row.
- Delete is a hard delete: the word is removed from the list.
- The view button stays removed from «Palabras prohibidas». The upload CSV button stays disabled. «Países» and «Ciudades» stay read-only: their edit and delete buttons stay disabled.
- Every text is an i18n key with `en` and `es` values. Every error, warning and notice is a toast.

## Contract

Confirmed in `matchmap-api/contracts/graphql/moderation.graphqls` at `1ed551f`:

- `updateProhibitedWord(id: ID!, word: String!, category: ProhibitedCategory!, language: String!, active: Boolean!): ProhibitedWord!`
- `deleteProhibitedWord(id: ID!): Boolean!`
- `setProhibitedWordActive` no longer exists. Its replacement is the `active` argument of the update.

Errors reported by the API for this change (`matchmap-api` `edit-prohibited-word`, archived): `DUPLICATE_WORD` when an edit makes the normalized word and category equal to another word, `VALIDATION_FAILED` with the field name for invalid values or an unknown id, `FORBIDDEN` for accounts without the ADMIN role.

The API duplicate key is normalized word + language, for create and update, as agreed (`matchmap-api` commit `5f28989`, migration `V10`, service `ProhibitedWordAdminService`). Its `DUPLICATE_WORD` message text still says «in this category», which the panel does not show: the panel uses the error code.

## Capabilities

### Modified

- `masters-catalog`: the edit and delete buttons of «Palabras prohibidas» are enabled. The inline edit row, the delete confirmation modal and the row validation are added. The read-only requirement is narrowed to «Países», «Ciudades» and the upload action.

## Out of scope

- Editing or deleting countries or cities.
- Uploading prohibited words from a CSV file.
- Undo after a delete.
- A separate activate/deactivate action. The active flag is edited in the row.

## Decisions taken

- Edit happens in the table row, not in a modal.
- Delete is a hard delete.
- The delete confirmation is a modal, because it asks the user to decide. Errors and results are toasts.
- Opening another row to edit discards the open row without asking.
- Any field can be changed in an edit, including the active flag.

## Open points

- The `DUPLICATE_WORD` message text in `matchmap-api` says «in this category». Owner of `matchmap-api` to confirm whether to fix the text. The panel does not depend on it.
