# order-data Specification

## Purpose
Stores each restaurant's sales: orders, their lines (copying the item name and price at the time of sale), and the payment. A sale is recorded in one step by a database function that takes prices from the menu, rejects invalid carts, ignores repeated submissions, and is the only way to write. Members can read their restaurant's sales, and only owners, managers, and cashiers can make one.

## Requirements

### Requirement: Orders
The database SHALL store each sale as one row in an `orders` table that belongs to one restaurant and records its status, total, payment method, amount paid, who made it, and when.

#### Scenario: Status values
- **WHEN** an order is stored
- **THEN** its status is one of `pending`, `preparing`, `ready`, `completed`, or `cancelled`

#### Scenario: Payment methods
- **WHEN** an order is stored
- **THEN** its payment method is one of `cash`, `gcash`, or `maya`

#### Scenario: Money is whole centavos
- **WHEN** an order's total or amount paid is stored
- **THEN** both are integers in centavos, the total is not negative, and the amount paid is at least the total

### Requirement: Order lines copy the sale
The database SHALL store each line of an order in an `order_items` table, copying the item's name and unit price at the time of sale, together with a quantity.

#### Scenario: Line contents
- **WHEN** a sale is recorded
- **THEN** each line holds the item's name, its unit price in centavos, and a quantity between 1 and 99

#### Scenario: Menu changes do not rewrite history
- **WHEN** a menu item is renamed or repriced after it was sold
- **THEN** the old order line still shows the original name and price

#### Scenario: Deleted menu item
- **WHEN** a menu item that was sold is deleted
- **THEN** its order lines remain, with the name and price intact and no link to the deleted item

### Requirement: Lines stay inside their order's restaurant
An order line SHALL NOT belong to a different restaurant than its order, and SHALL NOT point at a menu item from a different restaurant.

#### Scenario: Cross-restaurant line
- **WHEN** a line is inserted whose restaurant differs from its order's restaurant or its menu item's restaurant
- **THEN** the database rejects the row

### Requirement: Record a sale in one step
The database SHALL provide a `create_order` function that records an order, its lines, and its payment together, taking a client-generated id, a payment method, an amount paid, and a list of items with quantities.

#### Scenario: Valid sale
- **WHEN** a cashier calls `create_order` with available items, quantities, and enough payment
- **THEN** one order with the status `completed` exists, with one line per item, and the order's id is returned

#### Scenario: Prices come from the menu
- **WHEN** a sale is recorded
- **THEN** each unit price and the total are taken from the restaurant's menu, and the function accepts no prices from the caller

#### Scenario: Total is the sum of the lines
- **WHEN** a sale has several lines
- **THEN** the order's total equals the sum of unit price times quantity for every line

#### Scenario: Who made the sale
- **WHEN** a sale is recorded
- **THEN** the order records the signed-in caller as its creator, and never a value supplied by the caller

#### Scenario: Restaurant comes from the session
- **WHEN** a sale is recorded
- **THEN** the order belongs to the caller's own restaurant, and the function accepts no restaurant id from the caller

### Requirement: Sale validation
The `create_order` function SHALL refuse a sale that is incomplete or inconsistent, and SHALL record nothing when it does.

#### Scenario: Empty cart
- **WHEN** the list of items is empty
- **THEN** the call is rejected and nothing is created

#### Scenario: Invalid quantity
- **WHEN** an item has a quantity of 0, a negative number, or more than 99
- **THEN** the call is rejected and nothing is created

#### Scenario: Repeated item
- **WHEN** the same menu item appears twice in the list
- **THEN** the call is rejected and nothing is created

#### Scenario: Unavailable item
- **WHEN** an item in the cart is marked unavailable
- **THEN** the call is rejected and nothing is created

#### Scenario: Unknown or foreign item
- **WHEN** an item id does not exist, or belongs to another restaurant
- **THEN** the call is rejected and nothing is created

#### Scenario: Invalid payment method
- **WHEN** the payment method is not `cash`, `gcash`, or `maya`
- **THEN** the call is rejected and nothing is created

#### Scenario: Not enough paid
- **WHEN** the amount paid is less than the total
- **THEN** the call is rejected and nothing is created

#### Scenario: One bad line spoils the sale
- **WHEN** a cart has one valid item and one invalid item
- **THEN** the call is rejected and no order and no lines are created

### Requirement: No duplicate sales
The `create_order` function SHALL treat the client-generated id as the identity of a sale, so submitting the same id again does not create a second order.

#### Scenario: Same submission twice
- **WHEN** `create_order` is called twice with the same client id
- **THEN** only one order exists, and both calls return the same order id

#### Scenario: Same id in another restaurant
- **WHEN** two different restaurants each record a sale with the same client id
- **THEN** both sales are saved

### Requirement: Who may sell
Only owners, managers, and cashiers of a restaurant SHALL be able to record a sale in it.

#### Scenario: Cashier
- **WHEN** a cashier calls `create_order`
- **THEN** the sale is recorded

#### Scenario: Kitchen staff
- **WHEN** a kitchen member calls `create_order`
- **THEN** the call is rejected and nothing is created

#### Scenario: Not a member
- **WHEN** a signed-in user with no restaurant calls `create_order`
- **THEN** the call is rejected and nothing is created

#### Scenario: Signed-out caller
- **WHEN** a request with no signed-in user calls `create_order`
- **THEN** the call is rejected and nothing is created

### Requirement: Members read their restaurant's sales
Any member of a restaurant SHALL be able to read its orders and order lines, and no one else SHALL.

#### Scenario: Member reads sales
- **WHEN** a member queries `orders` and `order_items`
- **THEN** their restaurant's sales are returned

#### Scenario: Other restaurant's sales
- **WHEN** a user queries `orders` while another restaurant has sales
- **THEN** only their own restaurant's sales are returned

#### Scenario: Signed-out visitor
- **WHEN** a request with no signed-in user queries `orders` or `order_items`
- **THEN** no rows are returned

### Requirement: No direct writes
Signed-in users SHALL NOT be able to insert, update, or delete rows in `orders` or `order_items` directly.

#### Scenario: Direct insert
- **WHEN** a signed-in user, including an owner, inserts a row into `orders` directly
- **THEN** the request is rejected

#### Scenario: Direct change
- **WHEN** a signed-in user updates a total or deletes an order directly
- **THEN** the request is rejected and the order is unchanged

### Requirement: Sales follow their restaurant
A restaurant's orders and order lines SHALL be deleted when the restaurant is deleted, and an order's lines SHALL be deleted when the order is.

#### Scenario: Restaurant is deleted
- **WHEN** a restaurant row is deleted
- **THEN** its orders and order lines are deleted too

### Requirement: Schema lives in migration files
The tables, function, and policies SHALL be saved as a SQL file in `supabase/migrations/`.

#### Scenario: Structure is reproducible
- **WHEN** the migration files are applied in order to an empty database
- **THEN** the order tables, function, and policies exist
