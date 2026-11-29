# Design: add-prohibited-word

## Contract baseline

`matchmap-api` commit `fdb091f` («Add the prohibited word schema»). Checked with `git -C C:\workspace\pablo\matchmap-api log --oneline fdb091f..HEAD -- contracts/`: no commit after it changes the contracts.

Used from `contracts/graphql/moderation.graphqls`:

- `createProhibitedWord(word: String!, category: ProhibitedCategory!, language: String!): ProhibitedWord!`.
- `ProhibitedWord` fields returned: `id`, `word`, `category`, `language`, `active`. `normalized` is not requested.
- `ProhibitedCategory`: `CHILD_SAFETY`, `HATE`, `VIOLENCE`, `SEXUAL`, `IMPERSONATION`, `RESERVED`.

The contract does not define the error the API returns for a duplicate word, nor which fields it checks. See «Open points».

## Routes

No change. `/masters/prohibited-words` already exists and the create button is shown there.

## Data

### Mutation

New file `src/app/features/masters/data/create-prohibited-word.mutation.ts`:

- `CREATE_PROHIBITED_WORD_MUTATION`: `mutation CreateProhibitedWord($word: String!, $category: ProhibitedCategory!, $language: String!) { createProhibitedWord(word: $word, category: $category, language: $language) { id word category language active } }`.
- `CreateProhibitedWordInput` interface with `word`, `category`, `language`.

The page calls it with Apollo `mutate` and `refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }]` with `awaitRefetchQueries: true`, so the table shows the new word when the modal closes. This is simpler than editing the cache, and the query is one list.

### Duplicate check

New pure function in `src/app/features/masters/prohibited-word-form.ts`:

- `normalizeForCompare(value: string): string` returns the trimmed value in lower case.
- `findDuplicate(words, word, language): ProhibitedWordRecord | undefined` returns the first word with the same `normalizeForCompare(word)` and the same `language`. Category is not compared.

The function receives `state().source.prohibitedWords` from the page, the list already loaded. The API stays the final check.

### Category and language options

- Categories: a constant `PROHIBITED_CATEGORIES` in `masters.model.ts` with the six contract values, in contract order.
- Languages: the application languages come from `core/i18n/language.ts`, which exports `Language = 'en' | 'es'`. Add a constant `LANGUAGES: readonly Language[] = ['en', 'es']` in that file, and use it in the select. `pickLanguage` already gives the default from the browser; the default for the field is `TranslateService.currentLang`, which the app sets from `pickLanguage` at startup (`core/i18n/setup.ts`). If `currentLang` is not `en` or `es`, use `en`.

## Components

### Table changes (`master-table`)

- New input `actions: readonly MasterAction[]`, where `MasterAction = 'view' | 'edit' | 'delete'`. Each master in `MASTER_ACTIONS` in `masters.model.ts`: `prohibited-words` → `['edit', 'delete']`; `countries` and `cities` → `['view', 'edit', 'delete']`. The actions column renders only the listed buttons. Its colspan uses `columns().length + 1` as now.
- New input `createEnabled: boolean`, default `false`, and output `create`. The plus button is enabled when `createEnabled` is true, and emits `create` on click. The upload button stays disabled.

The page passes `createEnabled` only for `prohibited-words`, and handles `(create)` by opening the dialog.

### Create dialog (`prohibited-word-dialog`)

New component `src/app/features/masters/components/prohibited-word-dialog/`, with `.ts`, `.html`, `.css` and `.spec.ts`:

- Inputs: `visible` (boolean, two-way through `model`), `existing: readonly ProhibitedWordRecord[]`, `saving: boolean`, `apiError: string | null`.
- Output: `submitted` with `{ word, category, language }` after the form is valid and the duplicate check passes. The page owns the mutation.
- Uses PrimeNG `p-dialog` (`primeng/dialog`, already in PrimeNG 21.1.10) with:
  - `[modal]="true"`, `[closable]="false"`, `[closeOnEscape]="false"`, `[draggable]="false"`, `[resizable]="false"`, so the component owns the close path.
  - `[header]` is the title `masters.create.title`, with the X button placed in the header template. The header template is needed to keep the X at the right side of the title. The X is a `pButton` with `text`, `rounded` and `aria-label` `masters.create.close`, and calls `requestClose()`.
  - Escape: `(keydown.escape)="requestClose()"` on the dialog content. The focus trap keeps the focus inside the dialog, so the event reaches the content.
  - Footer: one `pButton` «Crear» (`masters.create.submit`), `[loading]` while the mutation runs, aligned to the right with `flex justify-end`.
- Form: `NonNullableFormBuilder` (`@angular/forms`, already used by the app through `FormsModule`). Controls: `word` (required, trimmed by a validator), `category` (required, default `null` through a `FormControl<ProhibitedCategory | null>`), `language` (required, default from `TranslateService.currentLang`).
- Validation: runs on «Crear» with `form.markAllAsTouched()`. The word error for an empty value is `masters.create.error.wordRequired`. The duplicate error is `masters.create.error.duplicate`, set with `setErrors({ duplicate: true })` on `word` after `findDuplicate` finds a match. The duplicate error clears when the word or language changes, through `valueChanges`.
- Category and language show `masters.create.error.required` when empty.
- `requestClose()`:
  - If `form.dirty` is false, hide the dialog.
  - If true, open the confirmation dialog.
- Confirmation: a second `p-dialog` inside the same component, with `[modal]="true"`, `[closable]="false"`, title `masters.create.discard.title`, text `masters.create.discard.message`, two buttons: «Salir» (`masters.create.discard.leave`, secondary) that resets the form and hides both dialogs, and «Quedarse» (`masters.create.discard.stay`, primary) that closes the confirmation only.
- Submit: `save()` validates, runs `findDuplicate` against `existing`, and emits `submitted`. The page runs the mutation and sets `saving` and `apiError` back into the dialog.
- API error: the page maps the error. See «API errors».

### API errors

The page sends the mutation and catches the error:

- If the error carries a stable code for a duplicate or invalid word (to be confirmed, see «Open points»), the page sets `apiError` for the dialog, which shows it under «Palabra».
- Any other error: `NotificationStore.show('error', 'masters.create.error.generic')`, and the dialog stays open.
- Success: `NotificationStore.show('info', 'masters.create.success')`, the dialog hides, and the form resets.

`NotificationKind` has `info`, `warning` and `error` only, so the success toast uses `info`.

### Page changes (`masters.page`)

- New state `creating: signal(boolean)` and `createError: signal<string | null>`.
- `openCreate()` sets the dialog `visible` to true, only when the master is `prohibited-words`.
- `create(input)` runs `apollo.mutate` with the mutation, `refetchQueries` and `awaitRefetchQueries`, sets `creating` during the call, and handles the result as in «API errors».
- The existing `state` and `rows` do not change.

## Behaviour

- Closing with the X or Escape with no changes: hides at once.
- Closing with changes: shows the confirmation. «Salir» discards the values. «Quedarse» keeps them.
- The form resets (`reset()`) after a successful create or after «Salir», so the next opening starts with empty fields and the default language.
- «Crear» is disabled while `creating` is true, so the request is not sent twice.

## Texts

New keys in `core/i18n/catalogues.ts`, in `en` and `es`:

- `masters.create.title`: «New prohibited word» / «Nueva palabra prohibida».
- `masters.create.close`: «Close» / «Cerrar».
- `masters.create.submit`: «Create» / «Crear».
- `masters.create.field.word`: «Word» / «Palabra». Reuses `masters.column.word` for the label, so the table and the form share the text.
- `masters.create.field.category`: «Category» / «Categoría». Reuses `masters.column.category`.
- `masters.create.field.language`: «Language» / «Idioma». Reuses `masters.column.language`.
- `masters.create.error.wordRequired`: «Enter a word» / «Escribe una palabra».
- `masters.create.error.required`: «Choose a value» / «Elige un valor».
- `masters.create.error.duplicate`: «This word already exists in this language» / «Esta palabra ya existe en este idioma».
- `masters.create.discard.title`: «Leave without saving?» / «¿Salir sin guardar?».
- `masters.create.discard.message`: «The word you entered will be lost» / «Se perderá la palabra que has escrito».
- `masters.create.discard.leave`: «Leave» / «Salir».
- `masters.create.discard.stay`: «Stay» / «Quedarse».
- `masters.create.success`: «Prohibited word created» / «Palabra prohibida creada».
- `masters.create.error.generic`: «The word could not be created» / «No se pudo crear la palabra».

The `masters.action.view` key stays in the catalogue, because «Países» and «Ciudades» still use it.

The category values are shown as their contract values, without translation (see the proposal).

## Icons

`tablerPlus` is already registered. No new icon.

## Tests

- `prohibited-word-form.spec.ts`: `normalizeForCompare` trims and lower-cases, `findDuplicate` matches the same word in the same language regardless of case and spaces, does not match the same word in another language, and does not depend on category.
- `prohibited-word-dialog.spec.ts`:
  - Closing an untouched form hides the dialog without the confirmation.
  - Closing a changed form shows the confirmation, «Quedarse» keeps the values, «Salir» resets them.
  - «Crear» with an empty word shows the required error and emits nothing.
  - «Crear» with a duplicate shows the duplicate error and emits nothing.
  - The language select has `en` and `es` only.
- `master-table.spec.ts`: the actions column renders only the buttons listed in `actions`; the plus button is enabled only when `createEnabled` is true and emits `create`.
- `masters.page.spec.ts`: the create button opens the dialog only on `prohibited-words`; a successful mutation refetches the list and shows the success toast; a failed mutation shows the generic toast and keeps the dialog open.

## Open points

- **API duplicate error.** The contract does not define the error for a duplicate. The design shows an API message under «Palabra» only when the API returns a stable error code, and shows the generic toast otherwise. The spec scenario «API rejects the word» says the API message is shown under «Palabra», so the code must be defined before the scenario can be met in full. Confirm with the `matchmap-api` owner how a duplicate is reported (an error code in `extensions`, or a fixed message), and whether the API checks word + language as the panel does.
- **Dialog close.** Escape is handled on the dialog content, not on the PrimeNG dialog, because `closeOnEscape` closes before the check. This is checked in the tests.
