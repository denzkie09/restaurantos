# menu-data Specification

## Purpose
Stores each restaurant's menu categories and items, with prices in whole centavos. Every member can read the menu, only owners and managers can change it, and the database keeps items inside their own restaurant.

## Requirements

### Requirement: Categories
The database SHALL store menu categories in a `categories` table, each belonging to one restaurant, with a name and a sort order.

#### Scenario: Category is created
- **WHEN** a category is inserted with a restaurant and a name
- **THEN** the database generates its id and creation time, and the sort order defaults to 0

#### Scenario: Blank name is rejected
- **WHEN** a category is inserted with an empty or blank name
- **THEN** the database rejects the row

#### Scenario: Duplicate name in the same restaurant
- **WHEN** a second category with the same name is inserted in the same restaurant
- **THEN** the database rejects the row

### Requirement: Menu items
The database SHALL store menu items in a `menu_items` table, each belonging to one restaurant, with a name, a price in centavos, an availability flag, and an optional category.

#### Scenario: Item is created
- **WHEN** an item is inserted with a restaurant, a name, and a price
- **THEN** the item is saved and is available by default

#### Scenario: Blank name is rejected
- **WHEN** an item is inserted with an empty or blank name
- **THEN** the database rejects the row

#### Scenario: Negative price is rejected
- **WHEN** an item is inserted with a price below zero
- **THEN** the database rejects the row

#### Scenario: Deleting a category keeps its items
- **WHEN** a category that has items is deleted
- **THEN** the items remain and have no category

### Requirement: Prices are whole centavos
Prices SHALL be stored as integers in centavos, so that ₱120.50 is stored as 12050.

#### Scenario: Decimal prices are impossible
- **WHEN** a price is stored
- **THEN** the column type is an integer, and no rounding error can occur

### Requirement: Items stay inside their restaurant
A menu item SHALL NOT point at a category that belongs to a different restaurant.

#### Scenario: Cross-restaurant category
- **WHEN** an item in restaurant A is inserted with a category that belongs to restaurant B
- **THEN** the database rejects the row

### Requirement: Role check
The database SHALL provide a function that tells whether the signed-in user holds one of a given list of roles in a given restaurant.

#### Scenario: Matching role
- **WHEN** a user with the role `manager` in a restaurant asks if they hold `owner` or `manager` there
- **THEN** the function answers yes

#### Scenario: Other role
- **WHEN** a user with the role `cashier` asks if they hold `owner` or `manager` there
- **THEN** the function answers no

#### Scenario: Other restaurant
- **WHEN** an owner of restaurant A asks if they hold `owner` in restaurant B
- **THEN** the function answers no

### Requirement: Members read their restaurant's menu
Any member of a restaurant SHALL be able to read its categories and menu items, and no one else SHALL.

#### Scenario: Cashier reads the menu
- **WHEN** a cashier queries `menu_items` in their restaurant
- **THEN** the items are returned

#### Scenario: Other restaurant's menu
- **WHEN** a user queries `menu_items` while another restaurant has items
- **THEN** only their own restaurant's items are returned

#### Scenario: Signed-out visitor
- **WHEN** a request with no signed-in user queries `menu_items` or `categories`
- **THEN** no rows are returned

### Requirement: Only owners and managers change the menu
Only users with the role `owner` or `manager` in a restaurant SHALL be able to create, update, or delete its categories and items.

#### Scenario: Manager adds an item
- **WHEN** a manager inserts a menu item in their restaurant
- **THEN** the item is saved

#### Scenario: Cashier cannot change the menu
- **WHEN** a cashier tries to insert, update, or delete a menu item
- **THEN** the request is rejected

#### Scenario: Outsider cannot change the menu
- **WHEN** a user tries to insert an item into a restaurant they do not belong to
- **THEN** the request is rejected

#### Scenario: Items cannot be moved to another restaurant
- **WHEN** a manager updates an item so that it points at a different restaurant
- **THEN** the request is rejected

#### Scenario: Signed-out visitor
- **WHEN** a request with no signed-in user tries to insert a menu item
- **THEN** the request is rejected

### Requirement: Menu follows its restaurant
A restaurant's categories and items SHALL be deleted when the restaurant is deleted.

#### Scenario: Restaurant is deleted
- **WHEN** a restaurant row is deleted
- **THEN** its categories and menu items are deleted too

### Requirement: Schema lives in migration files
The tables, policies, and functions SHALL be saved as a SQL file in `supabase/migrations/`.

#### Scenario: Structure is reproducible
- **WHEN** the migration files are applied in order to an empty database
- **THEN** the menu tables, functions, and policies exist
