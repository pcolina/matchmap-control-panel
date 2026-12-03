# user-management Specification

## Purpose
The «Usuarios» section of the control panel: list the accounts with their status, create an account with a temporary password, change its role and deactivate it without deleting any record.

## Requirements

### Requirement: Users section is reached from the sidebar
The «Usuarios» navigation item SHALL open the users section on its own route. The item SHALL be shown only to accounts with the role `ADMIN`. The panel SHALL NOT show the section to any other account.

#### Scenario: Administrator opens the section
- **WHEN** an account with the role `ADMIN` activates the «Usuarios» item
- **THEN** the router navigates to the users route
- **AND** the users table is shown in the main content area

#### Scenario: Item hidden for other accounts
- **WHEN** an account without the role `ADMIN` is signed in
- **THEN** the «Usuarios» item is not shown in the sidebar

### Requirement: Users table shows the account fields
The users section SHALL show a table with the columns «Email», «Usuario», «Rol», «Creado» and «Estado», and an actions column. Rows SHALL come from the `users` query, paginated with the `page` and `pageSize` values that the API returns. The «Estado» column SHALL show `ACTIVE` as «Activo» and `INACTIVE` as «Inactivo». The «Rol» column SHALL show `ADMIN` and `USER` as their contract values.

#### Scenario: Status labels
- **WHEN** the table shows an account with status `INACTIVE`
- **THEN** its «Estado» cell shows «Inactivo»

#### Scenario: Active status label
- **WHEN** the table shows an account with status `ACTIVE`
- **THEN** its «Estado» cell shows «Activo»

#### Scenario: Page of accounts
- **WHEN** the API returns a page with `totalPages` greater than 1
- **THEN** the table shows the items of the current page and a control to move to the others

### Requirement: Only the role of an account is editable
Email, username, creation date and status SHALL be read-only in the table. The only editable field SHALL be the role. The status SHALL change only through the «Reactivar» action of an `INACTIVE` account and the delete action. The panel SHALL NOT offer any operation that removes an account.

#### Scenario: Read-only fields
- **WHEN** an administrator edits an account
- **THEN** only the role control is available
- **AND** the email, username, creation date and status are not editable

### Requirement: Adding an account
The create button of the users section SHALL open a modal dialog with two fields: «Email» (text) and «Rol» (single-select dropdown with `ADMIN` and `USER`). The email SHALL be trimmed and checked for a standard email format and at most 254 characters before saving. Saving SHALL call `createUser` with the email and the role. The modal SHALL have a primary «Crear» button on the right and a cancel control.

#### Scenario: Account created
- **WHEN** an administrator submits a valid email and a role
- **THEN** the panel calls `createUser` with that email and role
- **AND** the panel shows a success notification
- **AND** the new account appears in the table with status «Activo»

#### Scenario: Invalid email is refused before saving
- **WHEN** an administrator submits an email that is not in a standard email format
- **THEN** the panel does not call `createUser`
- **AND** the «Email» field is marked as invalid
- **AND** an error notification is shown

#### Scenario: Email already in use
- **WHEN** `createUser` returns `extensions.code` `EMAIL_TAKEN`
- **THEN** the «Email» field is marked as invalid
- **AND** an error notification is shown
- **AND** no account is added to the table

#### Scenario: Role dropdown lists the roles
- **WHEN** the administrator opens the «Rol» dropdown
- **THEN** it lists `ADMIN` and `USER`, and one of them can be selected

### Requirement: Temporary password is shown once
After `createUser` succeeds, the panel SHALL show the `temporaryPassword` in a popup over a darkened background, with a button to copy it and a notice that it will not be shown again. The popup SHALL close only with its explicit close button. The panel SHALL NOT store the password in memory after the popup closes, in browser storage, or in the table. This display is temporary and SHALL be removed when the email delivery change exists.

#### Scenario: Password shown after create
- **WHEN** `createUser` succeeds
- **THEN** the popup shows the temporary password
- **AND** the popup offers a copy button

#### Scenario: Popup closes only by its button
- **WHEN** the popup is open and the administrator presses Escape or clicks outside it
- **THEN** the popup stays open

#### Scenario: Password is not kept
- **WHEN** the popup is closed
- **THEN** the table, the browser storage and the application state no longer contain the password

### Requirement: Changing the role of an account
The edit action of a row SHALL turn only the role cell into a single-select dropdown with `ADMIN` and `USER`, with a save and a cancel action. Saving SHALL call `updateUser` with the account id and `{ role }` only. Cancelling SHALL restore the saved role and call nothing.

#### Scenario: Role saved
- **WHEN** an administrator changes the role of another account and saves
- **THEN** the panel calls `updateUser` with that id and `{ role }`
- **AND** the table shows the new role
- **AND** a success notification is shown

#### Scenario: Cancel changes nothing
- **WHEN** an administrator changes a role and cancels
- **THEN** the panel does not call `updateUser`
- **AND** the row shows the saved role

#### Scenario: Self demotion refused by the API
- **WHEN** `updateUser` returns `extensions.code` `SELF_CHANGE_NOT_ALLOWED`
- **THEN** an error notification is shown
- **AND** the role shown in the table does not change

### Requirement: Deactivating an account
The delete action of a row SHALL open a confirmation dialog that names the account. Its footer SHALL have a «Cancelar» button and an «Eliminar» button, on the right. Confirming SHALL call `updateUser` with the account id and `{ status: INACTIVE }`. The account SHALL stay in the table with status «Inactivo». The panel SHALL NOT call any operation that deletes the record.

#### Scenario: Account deactivated
- **WHEN** an administrator confirms the deletion of another account
- **THEN** the panel calls `updateUser` with that id and `{ status: INACTIVE }`
- **AND** the account stays in the table with status «Inactivo»
- **AND** a success notification is shown

#### Scenario: Cancel changes nothing
- **WHEN** an administrator cancels the confirmation dialog
- **THEN** the panel does not call `updateUser`

#### Scenario: Self deactivation refused by the API
- **WHEN** `updateUser` returns `extensions.code` `SELF_CHANGE_NOT_ALLOWED`
- **THEN** an error notification is shown
- **AND** the account status does not change

#### Scenario: Inactive account has no delete action
- **WHEN** an account has status `INACTIVE`
- **THEN** its delete action is disabled

### Requirement: Permission errors
Every write operation SHALL be sent only by an account with the role `ADMIN`. When the API returns `extensions.classification` `FORBIDDEN`, the panel SHALL show an error notification and change nothing. For any other error code the panel SHALL show a generic error notification and change nothing.

#### Scenario: Forbidden write
- **WHEN** a write operation returns `FORBIDDEN`
- **THEN** an error notification is shown
- **AND** the table keeps its previous data

#### Scenario: Unknown error
- **WHEN** a write operation returns an error code that this change does not handle
- **THEN** a generic error notification is shown

### Requirement: Messages and texts
Every error, warning and notice SHALL be shown as a toast through the notification store. Field states MAY mark the field that failed, but the message itself SHALL be a toast. Every visible text of the users section SHALL be an i18n key with `en` and `es` values.

#### Scenario: Notice is a toast
- **WHEN** an operation succeeds or fails
- **THEN** the message is shown as a toast, not as inline text

#### Scenario: Texts in both languages
- **WHEN** the panel runs in `es` or `en`
- **THEN** every text of the users section is shown in that language

### Requirement: Reactivating an account
The users table SHALL show a «Reactivar» action on each row whose account has status `INACTIVE`. The action SHALL be enabled only for accounts with the role `ADMIN`. Activating the action SHALL call `updateUser` with the account id and `{ status: ACTIVE }` only, without a confirmation dialog. On success the row SHALL show the status «Activo» and its delete action SHALL be enabled again.

#### Scenario: Account reactivated
- **WHEN** an administrator activates «Reactivar» on an `INACTIVE` account
- **THEN** the panel calls `updateUser` with that id and `{ status: ACTIVE }`
- **AND** the row shows the status «Activo»
- **AND** the row's delete action is enabled
- **AND** a success notification is shown

#### Scenario: Reactivate action only on inactive accounts
- **WHEN** an account has status `ACTIVE`
- **THEN** its row shows no «Reactivar» action

#### Scenario: Reactivation refused by the API
- **WHEN** `updateUser` returns `extensions.classification` `FORBIDDEN`
- **THEN** an error notification is shown
- **AND** the row keeps the status «Inactivo»

#### Scenario: Account no longer exists
- **WHEN** `updateUser` returns `extensions.code` `NOT_FOUND`
- **THEN** an error notification is shown
- **AND** the page refetches the current page of accounts
