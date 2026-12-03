## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Only the role of an account is editable
Email, username, creation date and status SHALL be read-only in the table. The only editable field SHALL be the role. The status SHALL change only through the «Reactivar» action of an `INACTIVE` account and the delete action. The panel SHALL NOT offer any operation that removes an account.

#### Scenario: Read-only fields
- **WHEN** an administrator edits an account
- **THEN** only the role control is available
- **AND** the email, username, creation date and status are not editable
