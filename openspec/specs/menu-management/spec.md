# menu-management Specification

## Purpose
Gives restaurant members a menu page: everyone can read the menu, and owners and managers can add categories and items, change availability, and delete items. Prices are typed in pesos and stored as whole centavos, and the database enforces who may change anything.

## Requirements

### Requirement: Menu page
The app SHALL provide a `/menu` page that shows the restaurant's categories and the items in each, to any member of the restaurant.

#### Scenario: Member views the menu
- **WHEN** a signed-in member opens `/menu`
- **THEN** each category is shown with its items, and items without a category appear under "Uncategorized"

#### Scenario: Prices are shown in pesos
- **WHEN** an item stored as 6500 centavos is shown
- **THEN** its price appears as ₱65.00

#### Scenario: Unavailable items are marked
- **WHEN** an item is marked unavailable
- **THEN** the page shows it as unavailable

#### Scenario: Only the user's own restaurant
- **WHEN** two restaurants have menus and a member of one opens `/menu`
- **THEN** only their own restaurant's menu is shown

### Requirement: Menu access
The `/menu` page SHALL send visitors who are not signed in to `/login`, and signed-in users who have no restaurant to `/onboarding`.

#### Scenario: Signed-out visitor
- **WHEN** a visitor who is not signed in opens `/menu`
- **THEN** they are redirected to `/login`

#### Scenario: User without a restaurant
- **WHEN** a signed-in user with no restaurant opens `/menu`
- **THEN** they are redirected to `/onboarding`

### Requirement: Role-aware controls
The `/menu` page SHALL show editing controls only to owners and managers.

#### Scenario: Manager
- **WHEN** an owner or manager opens `/menu`
- **THEN** the forms to add categories and items, and the controls to change availability and delete items, are shown

#### Scenario: Cashier or kitchen staff
- **WHEN** a cashier or kitchen member opens `/menu`
- **THEN** the menu is shown without any editing controls

### Requirement: Add a category
Owners and managers SHALL be able to add a category by entering a name.

#### Scenario: Valid name
- **WHEN** an owner or manager submits a new category name
- **THEN** the category appears on the menu

#### Scenario: Blank name
- **WHEN** the name is empty or only spaces
- **THEN** the form shows a clear message and no category is created

#### Scenario: Duplicate name
- **WHEN** the name already exists in the restaurant
- **THEN** the form shows a clear message and no second category is created

### Requirement: Add an item
Owners and managers SHALL be able to add an item with a name, a price in pesos, and an optional category.

#### Scenario: Valid item
- **WHEN** an owner or manager submits the name `Iced Tea`, the price `65`, and a category
- **THEN** the item is saved with the price 6500 centavos and appears under that category

#### Scenario: Price with centavos
- **WHEN** the price `120.50` is submitted
- **THEN** it is saved as 12050 centavos

#### Scenario: Item without a category
- **WHEN** no category is chosen
- **THEN** the item is saved and appears under "Uncategorized"

#### Scenario: Invalid price
- **WHEN** the price is empty, negative, not a number, or has more than two decimal places
- **THEN** the form shows a clear message and no item is created

#### Scenario: Blank name
- **WHEN** the name is empty or only spaces
- **THEN** the form shows a clear message and no item is created

### Requirement: Change availability
Owners and managers SHALL be able to mark an item available or unavailable.

#### Scenario: Mark unavailable
- **WHEN** an owner or manager marks an available item unavailable
- **THEN** the item is shown as unavailable and stays so after reloading the page

### Requirement: Delete an item
Owners and managers SHALL be able to delete an item.

#### Scenario: Item is deleted
- **WHEN** an owner or manager deletes an item
- **THEN** it no longer appears on the menu

### Requirement: The database enforces the rules
Every change made from the menu page SHALL be checked by the database's own rules, whatever the page shows.

#### Scenario: Cashier submits a change anyway
- **WHEN** a cashier submits a menu change directly, bypassing the hidden controls
- **THEN** the change is rejected, nothing is saved, and the user sees a general error

#### Scenario: Raw errors stay hidden
- **WHEN** the database rejects a change
- **THEN** the page shows a friendly message and never shows the raw database error

### Requirement: Restaurant comes from the session
The page SHALL decide which restaurant a change applies to from the signed-in user's own membership, never from a value sent by the browser.

#### Scenario: Tampered form
- **WHEN** a request names a restaurant id different from the user's own
- **THEN** the request is ignored or rejected, and nothing changes in the other restaurant

### Requirement: Link from the dashboard
The dashboard SHALL link to the menu page.

#### Scenario: Open the menu
- **WHEN** a signed-in user with a restaurant opens the dashboard
- **THEN** a link to `/menu` is shown

### Requirement: Lookup includes the role
The restaurant lookup SHALL also return the signed-in user's role in the restaurant.

#### Scenario: Role is available
- **WHEN** a page asks for the current restaurant
- **THEN** the result includes the restaurant's id and name and the user's role
