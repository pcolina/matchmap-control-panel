# Proposal: add-prohibited-word

## Why

The «Palabras prohibidas» master is read-only today: its create button is disabled, so the administrator cannot add a prohibited word from the panel. The contract already has the `createProhibitedWord` mutation in `matchmap-api/contracts/graphql/moderation.graphqls` (baseline `fdb091f`, unchanged for prohibited words since then).

The eye (view) action of the masters page has no detail to show: the panel already displays every field the prohibited word query returns (`id`, `word`, `category`, `language`, `active`, and `normalized` is not requested). The eye is removed from the prohibited words table.

## What Changes

- The create (plus) button in the toolbar of «Palabras prohibidas» becomes enabled. Only this master's toolbar changes; the create button of «Países» and «Ciudades» stays disabled, because the contract has no mutation for them.
- Clicking it opens a modal dialog over a darkened background, with a title, the form and a footer:
  - «Palabra»: text, required.
  - «Categoría»: select with the six values of `ProhibitedCategory` (`CHILD_SAFETY`, `HATE`, `VIOLENCE`, `SEXUAL`, `IMPERSONATION`, `RESERVED`), shown as their contract values.
  - «Idioma»: select with the languages of the application (`en` and `es`), required. The default is the current language of the panel.
  - The footer has one button, «Crear», as the main action, placed on the right.
  - The modal has an X button in its header that closes it.
- Closing the modal with the X, or with the Escape key, when the form has unsaved changes opens a confirmation modal asking whether the user is sure to leave without saving, with the options to leave or to stay. When the form has no changes, the modal closes without asking.
- Submitting calls `createProhibitedWord(word, category, language)`. The form does not send `normalized` or `active`; the API derives the normalized form and sets the initial state.
- Validation runs when the user presses «Crear»:
  - «Palabra» must not be empty (after trimming spaces).
  - «Idioma» is required. The pair «Palabra» + «Idioma» is the unique key: if a word with the same language is already in the prohibited words list, the submit is rejected with a message under the «Palabra» field, saying that the word already exists in that language. The comparison ignores case and surrounding spaces, against the words already loaded in the table.
  - «Categoría» is required. It does not take part in the uniqueness check.
  - Validation errors are shown next to the field, the form stays open, and nothing is sent to the API.
- If the API rejects the mutation (for example, a duplicate that the panel did not detect, or an invalid word), the form stays open with the values kept, the message from the API is shown under «Palabra» when it refers to the word, and otherwise an error toast is shown.
- On success the modal closes, a success toast is shown, and the «Palabras prohibidas» table shows the new word (its query is refetched or the cached list is updated).
- The modal has an accessible name, labels for each field, and an accessible name for the X button. Every visible text, including the confirmation, is an i18n key with `en` and `es` values.
- In the «Palabras prohibidas» table the eye button is removed from the actions column. The pencil and trash buttons stay disabled, as they are today. The upload CSV button and the activate/deactivate action stay disabled too.

## Capabilities

### Modified

- `masters-catalog`: the «Palabras prohibidas» toolbar create button is enabled and opens the create form. The actions column of «Palabras prohibidas» has two icon buttons (edit and delete) instead of three. The read-only requirement of the masters page is narrowed to the other masters and to the existing rows: the page creates a prohibited word only through this form.

## Out of scope

- Activating or deactivating a prohibited word (`setProhibitedWordActive`).
- Editing or deleting a prohibited word.
- Uploading prohibited words from a CSV file.
- Removing the eye from «Países» and «Ciudades». This change only covers «Palabras prohibidas».
- Creating countries or cities.
- Translating the category labels (the values are shown as they are in the contract).

## Decisions taken

- The eye is removed from «Palabras prohibidas» because there are no fields beyond the table to show in a detail view.
- The language is a select limited to the application languages (`en` and `es`), instead of free text, so the moderation lists do not receive a language the panel cannot show.
- The new word starts with the state the API gives it. The panel does not choose `active` on create.
- The unique key is the pair word + language. The same word may exist in another language, and category does not take part in the key.
- The duplicate check is done in the panel against the loaded list, and the API stays the final check, because the normalized form is derived by the API.
- The modal has no cancel button: the X and the confirmation cover leaving without saving.
- The unsaved-changes confirmation appears only when the user has changed a field, so closing an untouched form is immediate.

## Open points

- Confirm the duplicate check with the API: the contract does not say which fields the API checks for duplicates, so the design needs to confirm that the API uses word + language and how it reports a duplicate (error code or message).
