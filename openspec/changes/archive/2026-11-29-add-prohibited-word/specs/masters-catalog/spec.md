## MODIFIED Requirements

### Requirement: Actions column with disabled icon buttons

The last column of every table SHALL show icon buttons: view (eye), edit (pencil) and delete (trash). The «Palabras prohibidas» table SHALL NOT show the view button. Each button SHALL have an accessible name from the catalogue, and SHALL be disabled in this change.

#### Scenario: Buttons are present and disabled

- **WHEN** a «Países» or «Ciudades» table renders with at least one row
- **THEN** each row shows the view, edit and delete buttons
- **AND** each button is disabled and has an accessible name

#### Scenario: Prohibited words have no view button

- **WHEN** the «Palabras prohibidas» table renders with at least one row
- **THEN** each row shows the edit and delete buttons
- **AND** each button is disabled and has an accessible name
- **AND** the row has no view button

### Requirement: Toolbar with create and disabled upload buttons

Above each master table, at the top right, the page SHALL show two icon buttons: create (plus) and upload CSV (upload). Both SHALL have an accessible name from the catalogue. The upload button SHALL be disabled in this change. The create button SHALL be enabled only in «Palabras prohibidas», where it opens the create modal, and SHALL be disabled in «Países» and «Ciudades».

#### Scenario: Toolbar buttons on prohibited words

- **WHEN** the user opens `/masters/prohibited-words`
- **THEN** the toolbar shows the create button enabled at the top right, above the table
- **AND** the upload button is disabled and has an accessible name

#### Scenario: Toolbar buttons on countries and cities

- **WHEN** the user opens `/masters/countries` or `/masters/cities`
- **THEN** the toolbar shows the create and upload buttons, both disabled, and both have an accessible name

### Requirement: Data is read-only except prohibited word creation

The masters page SHALL read countries and cities from the `countries` query, and prohibited words from the `prohibitedWords` query, both from the shared GraphQL contract. Each master SHALL load its query once per page visit. The page SHALL NOT change, activate, deactivate or delete any country, city or prohibited word. The page SHALL create prohibited words only through the create modal of «Palabras prohibidas», using the `createProhibitedWord` mutation. The page SHALL NOT create countries or cities.

#### Scenario: One query per visit

- **WHEN** the user switches between «Países» and «Ciudades»
- **THEN** the page uses the data already loaded for that visit and does not query again

#### Scenario: Prohibited words query

- **WHEN** the user opens `/masters/prohibited-words`
- **THEN** the page runs the `prohibitedWords` query and does not run the `countries` query

## ADDED Requirements

### Requirement: Create prohibited word modal

The create button of «Palabras prohibidas» SHALL open a modal dialog over a darkened background. The modal SHALL have a title, an accessible name, and a header with an X button that closes it. The modal SHALL contain three fields: «Palabra» (text), «Categoría» (select with the six `ProhibitedCategory` values, shown as their contract values) and «Idioma» (select with `en` and `es`). The «Idioma» field SHALL default to the current language of the panel. The footer SHALL have one primary button, «Crear», placed on the right. The modal SHALL NOT have a cancel button.

#### Scenario: Opening the modal

- **WHEN** the user presses the create button of «Palabras prohibidas»
- **THEN** the modal opens over a darkened background
- **AND** the «Idioma» field shows the current language of the panel

#### Scenario: Category values

- **WHEN** the user opens the «Categoría» select
- **THEN** it lists `CHILD_SAFETY`, `HATE`, `VIOLENCE`, `SEXUAL`, `IMPERSONATION` and `RESERVED`

#### Scenario: Language values

- **WHEN** the user opens the «Idioma» select
- **THEN** it lists `en` and `es` only

### Requirement: Leaving the create modal

The create modal SHALL close with the X button or the Escape key. When the user has changed at least one field, closing SHALL first show a confirmation modal asking whether the user is sure to leave without saving, with a button to leave and a button to stay. Leaving SHALL discard the values. Staying SHALL keep the create modal open with its values. When no field has changed, the create modal SHALL close without the confirmation.

#### Scenario: Closing an untouched form

- **WHEN** the user closes the create modal without changing any field
- **THEN** the modal closes without a confirmation

#### Scenario: Closing a changed form

- **WHEN** the user has typed in «Palabra» and presses the X button
- **THEN** a confirmation modal asks whether the user is sure to leave without saving
- **AND** choosing to leave closes both modals and discards the values
- **AND** choosing to stay keeps the create modal open with its values

### Requirement: Validation before saving

When the user presses «Crear», the create modal SHALL validate the form before calling the API. «Palabra» SHALL NOT be empty after trimming spaces. «Idioma» and «Categoría» SHALL be required. The pair «Palabra» and «Idioma» SHALL be unique: when a word with the same language already exists in the loaded «Palabras prohibidas» list, the submit SHALL be rejected with an error toast saying the word already exists in that language. The comparison SHALL ignore case and surrounding spaces. Category SHALL NOT take part in the uniqueness check. Each validation error SHALL be shown as an error toast, the modal SHALL stay open, and the API SHALL NOT be called.

#### Scenario: Empty word

- **WHEN** the user presses «Crear» with «Palabra» empty or only spaces
- **THEN** an error toast says the word is required
- **AND** the mutation is not sent

#### Scenario: Duplicate word in the same language

- **WHEN** the user creates the word «Ejemplo» in `es` and the list already has «ejemplo» in `es`
- **THEN** an error toast says the word already exists in that language
- **AND** the mutation is not sent

#### Scenario: Same word in another language

- **WHEN** the user creates the word «Ejemplo» in `en` and the list has «Ejemplo» only in `es`
- **THEN** no duplicate message is shown
- **AND** the mutation is sent

#### Scenario: Same word and language, other category

- **WHEN** the user creates a word already in the list with the same language but another category
- **THEN** the submit is rejected as a duplicate, because category is not part of the key

### Requirement: Saving a prohibited word

Submitting a valid form SHALL call `createProhibitedWord` with `word`, `category` and `language`. The form SHALL NOT send `normalized` or `active`. On success the modal SHALL close, a success toast SHALL be shown, and the «Palabras prohibidas» table SHALL show the new word. If the API rejects the mutation, the modal SHALL stay open with its values kept. When the API message refers to the word, it SHALL be shown under «Palabra»; otherwise an error toast SHALL be shown.

#### Scenario: Successful create

- **WHEN** the API accepts the new word
- **THEN** the modal closes
- **AND** a success toast is shown
- **AND** the table shows the new word

#### Scenario: API rejects the word

- **WHEN** the API rejects the mutation with a message about the word
- **THEN** the modal stays open with its values
- **AND** the API message is shown under «Palabra»

#### Scenario: API fails for another reason

- **WHEN** the mutation fails for a reason not about the word
- **THEN** the modal stays open with its values
- **AND** an error toast is shown

### Requirement: Texts in both languages for the create modal

Every visible text of the create modal, the confirmation modal, the validation messages and the toasts SHALL be an i18n key with `en` and `es` values, and the accessible name of the X button SHALL come from the catalogue.

#### Scenario: Spanish browser

- **WHEN** the browser language is `es`
- **THEN** the title, labels, buttons, validation messages and confirmation text of the create modal are in Spanish
