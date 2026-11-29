# masters-catalog Specification

## Purpose
TBD - created by archiving change add-masters-page. Update Purpose after archive.

## Requirements

### Requirement: Masters page opens the first master
The masters page SHALL list three masters in this order: «Palabras prohibidas» (`prohibited-words`), «Países» (`countries`) and «Ciudades» (`cities`). Opening `/masters` SHALL redirect to `/masters/prohibited-words`.

#### Scenario: Default master
- **WHEN** the user opens `/masters`
- **THEN** the browser shows `/masters/prohibited-words`
- **AND** the dropdown shows «Palabras prohibidas» as selected

### Requirement: Master dropdown replaces the page title
The masters page SHALL show a dropdown with the three masters in place of a page title. Choosing a master SHALL navigate to `/masters/<master>`. The breadcrumb trail SHALL be generated from that URL, as required by the breadcrumb trail.

#### Scenario: Choosing a master updates the trail
- **WHEN** the user selects «Ciudades» in the dropdown
- **THEN** the browser shows `/masters/cities`
- **AND** the trail shows «Maestros», a chevron, and «Ciudades» as the current page

#### Scenario: Labels come from the catalogue
- **WHEN** the masters page renders
- **THEN** each master name uses the `breadcrumb.<master>` translation in the current language

### Requirement: Master tables show the main columns
Each master SHALL show a table with the columns below, and a last actions column.

- «Palabras prohibidas»: «Palabra», «Categoría», «Idioma», «Activa».
- «Países»: «Código», «Nombre», «Ciudades» (number of cities).
- «Ciudades»: «País», «Ciudad», «Latitud», «Longitud».

#### Scenario: Countries table
- **WHEN** the user opens `/masters/countries`
- **THEN** the table has one row per country from the `countries` query, with its code, name and number of cities

#### Scenario: Cities table
- **WHEN** the user opens `/masters/cities`
- **THEN** the table has one row per city from the `countries` query, with the name of its country, its name, latitude and longitude

#### Scenario: Prohibited words table
- **WHEN** the user opens `/masters/prohibited-words`
- **THEN** the table has one row per word from the `prohibitedWords` query, with its word, its category value, its language and its active state

### Requirement: Prohibited words show their active state
The «Activa» column of «Palabras prohibidas» SHALL show «Sí» when the word is active and «No» when it is not, using the `masters.active.yes` and `masters.active.no` translations. The category SHALL be shown as its contract value.

#### Scenario: Inactive word
- **WHEN** a prohibited word has `active` set to false
- **THEN** its row shows «No» in the «Activa» column

#### Scenario: Category value
- **WHEN** a prohibited word has the category `HATE`
- **THEN** its row shows `HATE` in the «Categoría» column

### Requirement: Actions column with disabled icon buttons

The last column of every table SHALL show icon buttons: view (eye), edit (pencil) and delete (trash). The «Palabras prohibidas» table SHALL NOT show the view button. In «Palabras prohibidas» the edit and delete buttons SHALL be enabled. In «Países» and «Ciudades» all buttons SHALL be disabled. Each button SHALL have an accessible name from the catalogue.

#### Scenario: Buttons are present and disabled

- **WHEN** a «Países» or «Ciudades» table renders with at least one row
- **THEN** each row shows the view, edit and delete buttons
- **AND** each button is disabled and has an accessible name

#### Scenario: Prohibited words have no view button

- **WHEN** the «Palabras prohibidas» table renders with at least one row
- **THEN** each row shows the edit and delete buttons
- **AND** both buttons are enabled and have an accessible name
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

### Requirement: Headers sort and filter the whole master
Each column header SHALL offer sorting and a text filter. Sorting and filtering SHALL apply to all rows of the master, and pagination SHALL apply after them.

#### Scenario: Filter searches all rows
- **WHEN** the user types a text in the «Ciudad» filter of the cities table
- **THEN** the table shows only matching cities from all countries, not only the rows on the current page

#### Scenario: Sort applies to all rows
- **WHEN** the user sorts «Latitud» in the cities table
- **THEN** the order applies to all cities, and the first page shows the first rows of that order

### Requirement: Pagination with three page sizes
The tables SHALL paginate with 10 rows per page by default. The page size options SHALL be 10, 50 and 100.

#### Scenario: Default page size
- **WHEN** the user opens a master table with more than 10 rows
- **THEN** the table shows 10 rows
- **AND** the paginator offers 10, 50 and 100 rows per page

### Requirement: Empty and no-match states
A master with no rows SHALL show its header and one merged row with the text «No hay datos en esta tabla de maestros». When filters match no rows, the table SHALL show its header and one merged row with the text «Ningún resultado coincide con los filtros».

#### Scenario: Empty master
- **WHEN** the user opens a master whose query returns no rows
- **THEN** the header shows and one merged row says «No hay datos en esta tabla de maestros»

#### Scenario: No match
- **WHEN** a filter matches no rows
- **THEN** one merged row says «Ningún resultado coincide con los filtros»

### Requirement: Texts in both languages
Every visible text of the masters page SHALL be an i18n key with `en` and `es` values.

#### Scenario: Spanish browser
- **WHEN** the browser language is `es`
- **THEN** every label, header, empty-state message and button name on the masters page is in Spanish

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

### Requirement: Data changes only in prohibited words

The masters page SHALL NOT change, activate, deactivate or delete any country or city, and SHALL NOT create countries or cities.

#### Scenario: Countries and cities stay read-only

- **WHEN** the user opens «Países» or «Ciudades»
- **THEN** no edit, delete, create or activation action is enabled

### Requirement: Prohibited words use the contract mutations

The masters page SHALL change prohibited words only through the create modal, the inline edit row and the delete confirmation of «Palabras prohibidas». They SHALL use the `createProhibitedWord`, `updateProhibitedWord` and `deleteProhibitedWord` mutations. The page SHALL NOT use `setProhibitedWordActive`.

#### Scenario: Edit sends the update mutation

- **WHEN** the user saves an edited prohibited word
- **THEN** the page sends `updateProhibitedWord`
- **AND** it does not send `setProhibitedWordActive`

### Requirement: Inline edit row

Pressing the edit button of a «Palabras prohibidas» row SHALL turn that row into an editable row in the table. The editable row SHALL show four fields: «Palabra» (text), «Categoría» (select with the six `ProhibitedCategory` values), «Idioma» (select with `en` and `es`) and «Activa» (select with «Sí» and «No»). The editable row SHALL show a save button (check) and a cancel button (X), each with an accessible name from the catalogue.

#### Scenario: Opening a row for editing

- **WHEN** the user presses the edit button of a prohibited word
- **THEN** that row shows the four fields with the saved values
- **AND** the row shows the save and cancel buttons

#### Scenario: Edit changes every field

- **WHEN** the user changes the word, the category, the language and the active value of a row and presses save
- **THEN** the mutation is sent with all four values

### Requirement: One editable row at a time

Only one row SHALL be editable at a time.

#### Scenario: Opening another row discards the open one

- **WHEN** a row is editable with unsaved changes and the user presses the edit button of another row
- **THEN** the first row returns to its saved values without a confirmation and without a message
- **AND** the second row becomes editable

#### Scenario: Cancel discards the changes

- **WHEN** the user changes the word of an editable row and presses cancel
- **THEN** the row shows the saved word again
- **AND** no mutation is sent and no message is shown

#### Scenario: Edit ends when the row leaves the view

- **WHEN** a filter, a sort or a page change hides the editable row
- **THEN** the edit is discarded without a message

### Requirement: Validation of an edited prohibited word

When the user presses save on an editable row, the table SHALL validate the row before calling the API, with the rules of «Validation before saving». The row being edited SHALL NOT count as another word. Each validation error SHALL be an error toast, the row SHALL stay editable and the API SHALL NOT be called.

#### Scenario: Empty word on edit

- **WHEN** the user saves an editable row with «Palabra» empty or only spaces
- **THEN** an error toast says the word is required
- **AND** the row stays editable
- **AND** the mutation is not sent

#### Scenario: Edited word duplicates another word

- **WHEN** the user saves a row with the word «Ejemplo» in `es` and another loaded row already has «ejemplo» in `es`
- **THEN** an error toast says the word already exists in that language
- **AND** the mutation is not sent

#### Scenario: Edit keeps the row's own word

- **WHEN** the user saves a row without changing its word or language
- **THEN** no duplicate message is shown, because the row is not compared with itself

### Requirement: Saving an edited prohibited word

A valid editable row SHALL call `updateProhibitedWord` with `id`, the trimmed `word`, `category`, `language` and `active`. On success the row SHALL leave edit mode, a success toast SHALL be shown and the table SHALL show the saved values. When the API rejects the update, the row SHALL stay editable with its values.

#### Scenario: Successful edit

- **WHEN** the API accepts the update
- **THEN** the row leaves edit mode and shows the saved values
- **AND** a success toast is shown

#### Scenario: API rejects the edit as a duplicate

- **WHEN** the API answers the update with `DUPLICATE_WORD`
- **THEN** an error toast says the word already exists in that language
- **AND** the row stays editable with its values

#### Scenario: API fails the edit

- **WHEN** the update fails for another reason
- **THEN** an error toast is shown
- **AND** the row stays editable with its values

### Requirement: Delete confirmation for a prohibited word

Pressing the delete button of a «Palabras prohibidas» row SHALL open a confirmation modal that names the word and asks whether the user is sure. The modal SHALL have a «Cancelar» button on the left and an «Eliminar» primary button on the right. Escape SHALL act as «Cancelar».

#### Scenario: Cancel keeps the word

- **WHEN** the user presses the delete button and then «Cancelar»
- **THEN** the modal closes
- **AND** the word stays in the table
- **AND** no mutation is sent

#### Scenario: Delete keeps an open edit

- **WHEN** a row is editable and the user presses the delete button of another row and then «Cancelar»
- **THEN** the editable row stays editable with its values

### Requirement: Deleting a prohibited word

Confirming the delete SHALL call `deleteProhibitedWord` with the word `id`. The modal SHALL stay open while the mutation runs and SHALL close when it ends. The delete is a removal: the word is not kept as inactive.

#### Scenario: Confirm deletes the word

- **WHEN** the user presses «Eliminar» in the confirmation for «Ejemplo»
- **THEN** the mutation is sent with the id of that word
- **AND** on success a success toast is shown and the word is no longer in the table

#### Scenario: Failed delete

- **WHEN** the delete mutation fails
- **THEN** an error toast is shown
- **AND** the word stays in the table

### Requirement: Texts in both languages for the edit and delete

Every visible text of the inline edit row, the delete confirmation, the validation messages and the toasts of edit and delete SHALL be an i18n key with `en` and `es` values, and the accessible names of the save, cancel and delete buttons SHALL come from the catalogue.

#### Scenario: Spanish browser

- **WHEN** the browser language is `es`
- **THEN** the labels, buttons, delete confirmation, validation messages and toasts of edit and delete are in Spanish
