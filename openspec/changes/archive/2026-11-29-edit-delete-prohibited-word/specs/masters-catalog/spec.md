## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Data is read-only except prohibited word creation

**Reason**: the edit and delete of prohibited words are added in this change, so the requirement is replaced by «Data changes only in prohibited words».

**Migration**: use «Data changes only in prohibited words».

## ADDED Requirements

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
