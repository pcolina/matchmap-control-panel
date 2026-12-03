# control-panel-shell

## ADDED Requirements

### Requirement: Users item requires the ADMIN role
The «Usuarios» navigation item SHALL be shown only when the role of the signed-in account is `ADMIN`, in addition to the profile rule of every item. For any other role the item SHALL NOT be shown and its route SHALL NOT be listed in the navigation.

#### Scenario: Administrator sees the users item
- **WHEN** the signed-in account has the role `ADMIN`
- **THEN** the «Usuarios» item is shown in its position in the navigation

#### Scenario: Non-administrator does not see the users item
- **WHEN** the signed-in account has a role other than `ADMIN`
- **THEN** the «Usuarios» item is not shown
- **AND** the other items keep their profile rule
