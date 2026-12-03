# pos-screens Specification

## Purpose
Gives owners, managers, and cashiers a point-of-sale screen: tap menu items into a cart, take cash, GCash, or Maya, and record the sale through the database, which decides the real total. It protects against double submissions and shows friendly messages for refusals. A sales page lists recent sales in Philippine time, and kitchen staff are kept off both screens.

## Requirements

### Requirement: POS access
The `/pos` page SHALL be available only to signed-in owners, managers, and cashiers of a restaurant.

#### Scenario: Signed-out visitor
- **WHEN** a visitor who is not signed in opens `/pos`
- **THEN** they are redirected to `/login`

#### Scenario: User without a restaurant
- **WHEN** a signed-in user with no restaurant opens `/pos`
- **THEN** they are redirected to `/onboarding`

#### Scenario: Kitchen staff
- **WHEN** a kitchen member opens `/pos`
- **THEN** they are redirected to `/dashboard`

#### Scenario: Cashier
- **WHEN** a cashier opens `/pos`
- **THEN** the POS is shown

### Requirement: Menu on the POS
The POS SHALL show the restaurant's menu grouped by category, with prices in pesos, so the cashier can tap items into the cart.

#### Scenario: Items by category
- **WHEN** the POS loads
- **THEN** each category is shown with its items, and items without a category appear under "Uncategorized"

#### Scenario: Unavailable items
- **WHEN** an item is marked unavailable
- **THEN** it is shown as unavailable and cannot be added to the cart

#### Scenario: Only the user's own restaurant
- **WHEN** two restaurants have menus and a member of one opens `/pos`
- **THEN** only their own restaurant's items are shown

### Requirement: Cart
The POS SHALL let the cashier build a cart by tapping items, and SHALL show each line and the cart total.

#### Scenario: Add an item
- **WHEN** the cashier taps an available item that is not in the cart
- **THEN** a line for it appears with a quantity of 1

#### Scenario: Add the same item again
- **WHEN** the cashier taps an item that is already in the cart
- **THEN** its quantity goes up by 1, and no second line is created

#### Scenario: Change quantity
- **WHEN** the cashier lowers a quantity to 0
- **THEN** the line is removed

#### Scenario: Quantity limit
- **WHEN** a line already has a quantity of 99
- **THEN** the cashier cannot raise it further

#### Scenario: Remove and clear
- **WHEN** the cashier removes a line or clears the cart
- **THEN** the line, or every line, disappears and the total updates

#### Scenario: Total
- **WHEN** the cart has several lines
- **THEN** the total shown equals the sum of each price times its quantity, written in pesos

### Requirement: Payment
The POS SHALL take a payment method of cash, GCash, or Maya and an amount paid in pesos, and SHALL show the change.

#### Scenario: Change
- **WHEN** the amount paid is at least the cart total
- **THEN** the screen shows the amount paid minus the total as the change

#### Scenario: Not enough paid
- **WHEN** the amount paid is less than the total
- **THEN** the sale cannot be completed and the screen says so

#### Scenario: Exact amount
- **WHEN** the cashier presses the exact amount button
- **THEN** the amount paid is filled in with the cart total

#### Scenario: Invalid amount
- **WHEN** the amount paid is empty, negative, not a number, or has more than two decimal places
- **THEN** the sale cannot be completed and the screen shows a clear message

### Requirement: Complete a sale
The POS SHALL record a sale by calling the database's `create_order` function, sending only the item ids, the quantities, the payment method, the amount paid, and a client id.

#### Scenario: Valid sale
- **WHEN** the cashier completes a sale with a valid cart and enough payment
- **THEN** one order is recorded, a confirmation is shown, and a new empty cart is started

#### Scenario: Empty cart
- **WHEN** the cart is empty
- **THEN** the sale cannot be completed

#### Scenario: No prices or identities from the browser
- **WHEN** a sale is submitted
- **THEN** the request contains no prices, no restaurant id, and no user id

### Requirement: The database decides the total
The confirmation SHALL show the total and amount paid recorded by the database, not the numbers shown while the cart was being built.

#### Scenario: Price changed while the cart was open
- **WHEN** an owner changes an item's price after the cashier opened the POS, and the cashier then completes the sale
- **THEN** the confirmation shows the total the database recorded, using the current menu price

#### Scenario: Payment no longer covers the total
- **WHEN** the price rose so that the amount paid is now less than the real total
- **THEN** the sale is refused, nothing is recorded, and the cart is kept

### Requirement: No duplicate sales from the screen
The POS SHALL protect against submitting the same sale twice.

#### Scenario: Double click
- **WHEN** the cashier clicks the complete button twice quickly
- **THEN** the button is disabled while the request runs and only one order is recorded

#### Scenario: Retry of the same cart
- **WHEN** a request fails and the cashier tries again without changing the cart
- **THEN** the same client id is sent, so an order that was already saved is not duplicated

#### Scenario: Fresh id for a new sale
- **WHEN** a sale succeeds, or the cart changes
- **THEN** the next submission uses a new client id

### Requirement: Friendly messages
The POS SHALL turn the database function's error codes into clear messages, SHALL keep the cart after a refusal, and SHALL never show raw database errors.

#### Scenario: Item no longer available
- **WHEN** the database refuses a sale because an item became unavailable
- **THEN** the cashier sees a message saying an item is no longer available, and the cart is kept

#### Scenario: Item no longer on the menu
- **WHEN** the database refuses a sale because an item was removed
- **THEN** the cashier sees a message to reload the menu, and the cart is kept

#### Scenario: Role not allowed
- **WHEN** a kitchen member submits a sale directly, bypassing the page
- **THEN** the database refuses it, nothing is recorded, and the user sees a clear message

#### Scenario: Unexpected error
- **WHEN** the database returns an error the page does not recognize
- **THEN** the cashier sees a general message, and the real error is only logged on the server

### Requirement: Sales page
A `/sales` page SHALL list the restaurant's recent sales to owners, managers, and cashiers.

#### Scenario: Recent sales
- **WHEN** an owner, manager, or cashier opens `/sales`
- **THEN** the latest 50 sales are shown, newest first, each with its time, payment method, total, and lines

#### Scenario: Philippine time
- **WHEN** a sale's time is shown
- **THEN** it is written in Philippine time

#### Scenario: No sales yet
- **WHEN** the restaurant has no sales
- **THEN** a message says so

#### Scenario: Only the user's own restaurant
- **WHEN** two restaurants have sales and a member of one opens `/sales`
- **THEN** only their own restaurant's sales are shown

#### Scenario: Access
- **WHEN** a signed-out visitor opens `/sales`, or a user with no restaurant, or a kitchen member
- **THEN** they are redirected to `/login`, `/onboarding`, or `/dashboard` respectively

### Requirement: Dashboard links
The dashboard SHALL link to the POS and the sales page for owners, managers, and cashiers, and not for kitchen staff.

#### Scenario: Cashier
- **WHEN** a cashier opens the dashboard
- **THEN** links to the POS and to sales are shown

#### Scenario: Kitchen staff
- **WHEN** a kitchen member opens the dashboard
- **THEN** no link to the POS or to sales is shown
