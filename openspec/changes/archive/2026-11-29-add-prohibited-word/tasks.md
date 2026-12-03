# Tasks: add-prohibited-word

## 1. Data and rules

- [x] 1.1 Add `CREATE_PROHIBITED_WORD_MUTATION` and the `CreateProhibitedWordInput` interface in `src/app/features/masters/data/create-prohibited-word.mutation.ts`, from the `createProhibitedWord` mutation of `matchmap-api/contracts/graphql/moderation.graphqls`.
- [x] 1.2 Add `PROHIBITED_CATEGORIES` (the six contract values, in contract order) and `MASTER_ACTIONS` (`prohibited-words`: `edit`, `delete`; `countries` and `cities`: `view`, `edit`, `delete`) to `src/app/features/masters/masters.model.ts`.
- [x] 1.3 Add `LANGUAGES: readonly Language[] = ['en', 'es']` to `src/app/core/i18n/language.ts`.
- [x] 1.4 Add `normalizeForCompare` and `findDuplicate` in `src/app/features/masters/prohibited-word-form.ts`. Compare the trimmed, lower-cased word and the language. Ignore the category.
- [x] 1.5 Write `prohibited-word-form.spec.ts`: same word and language with other case or spaces is a duplicate; same word in another language is not; category does not change the result.

## 2. Texts

- [x] 2.1 Add the keys listed in the design (`masters.create.*`) to `src/app/core/i18n/catalogues.ts`, in `en` and `es`.
- [x] 2.2 Check that `catalogues.spec.ts` covers the new keys in both languages.

## 3. Table

- [x] 3.1 Add the `actions` input (`MasterAction[]`) to `master-table.ts`. Render only the listed buttons in the actions column. Keep the buttons disabled.
- [x] 3.2 Add the `createEnabled` input and the `create` output. The plus button is enabled only when `createEnabled` is true. The upload button stays disabled.
- [x] 3.3 Pass `actions` from the page with `MASTER_ACTIONS[master]`.
- [x] 3.4 Update `master-table.spec.ts`: the actions column shows only the listed buttons; the plus button is enabled only when `createEnabled` is true and emits `create`.

## 4. Create dialog

- [x] 4.1 Create `prohibited-word-dialog` (`.ts`, `.html`, `.css`) with the inputs `visible`, `existing`, `saving` and the output `submitted`. The `apiError` input is not included yet (see 5.4).
- [x] 4.2 Build the form state: `word` (required, trimmed), `category` (required), `language` (required, default from the current translation language, or `en` if it is not a supported language). Signals are used, as in the login page, instead of reactive forms.
- [x] 4.3 Implement `submit()`: check the empty word and the missing category, check the duplicate with `findDuplicate`, and emit `submitted` only when valid.
- [x] 4.4 Implement the duplicate error: it follows the current word and language, so it clears when either changes.
- [x] 4.5 Add the main `p-dialog`: `closable` false, `closeOnEscape` false, the title, the X button in the header with its accessible name, Escape on the form calling `requestClose()`, and the «Crear» button in the footer on the right, disabled while `saving` is true.
- [x] 4.6 Implement `requestClose()`: hide when the form is untouched; show the confirmation when it has changes.
- [x] 4.7 Add the confirmation `p-dialog` with «Salir» (resets the form and hides both dialogs) and «Quedarse» (closes the confirmation only).
- [ ] 4.8 Show the API message under «Palabra». Not implemented: it depends on the duplicate error code (see 5.4).
- [x] 4.9 Reset the form after a successful create, and when the user leaves.
- [x] 4.10 Write `prohibited-word-dialog.spec.ts`: untouched form closes without the confirmation; changed form shows it; «Quedarse» keeps the values; «Salir» resets them; empty word and missing category emit nothing; duplicate emits nothing; the language select lists `en` and `es` only.
- [x] 4.11 Language and category selects append to the body and have a search filter, so the list is not cut off by the dialog and every option can be reached.
- [x] 4.12 Dialog width is 560 px maximum, and the title does not wrap.

## 5. Page

- [x] 5.1 Add the `creating` signal and `openCreate()` to `masters.page.ts`. `openCreate()` only opens the dialog on `prohibited-words`. The `createError` signal is not added (see 5.4).
- [x] 5.2 Add `create(input)`: call `apollo.mutate` with `refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }]` and `awaitRefetchQueries: true`.
- [x] 5.3 On success: show the `info` toast `masters.create.success`, hide the dialog, and reset the form.
- [ ] 5.4 On error with the duplicate code agreed with the `matchmap-api` owner, show the API message under «Palabra». Not implemented: the code is not defined yet. Until then every error shows the `error` toast `masters.create.error.generic` and keeps the dialog open.
- [x] 5.5 Pass `createEnabled` (true only for `prohibited-words`) and `(create)` to the table, and bind the dialog to the page state.
- [x] 5.6 Update `masters.page.spec.ts`: the create button opens the dialog only on `prohibited-words`; a success refetches the list and shows the toast; an error shows the generic toast and keeps the dialog open.
- [x] 5.7 The masters selector and the dialog selects are searchable by typing. The masters selector labels come from the translated breadcrumb.

## 6. Verification

- [x] 6.1 Run `pnpm test` (138 tests pass) and `pnpm build` (passes).
- [ ] 6.2 Run the app with `pnpm start` at `http://localhost:4400` against the backend on `http://localhost:8081`. Check, in `en` and `es`: the modal opens over a darkened background; the X and Escape close it; the confirmation appears only with changes; a duplicate in the same language is rejected; the same word in the other language is accepted; the new word shows in the table. Not done in this session: it needs the backend and a browser.
- [ ] 6.3 Check the layout at 320 px wide: no horizontal scroll on the page, and the modal fits the screen. Not done in this session.
- [ ] 6.4 Confirm the open point with the `matchmap-api` owner: the error code for a duplicate word. If it is not defined yet, keep the generic toast and report it.
