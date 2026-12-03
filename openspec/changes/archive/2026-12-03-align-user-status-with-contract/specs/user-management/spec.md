## MODIFIED Requirements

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
