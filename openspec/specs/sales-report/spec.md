# sales-report Specification

## Purpose
Summarizes one Philippine day of completed sales for a restaurant: the number of orders, the total, the totals by payment method, and the five best-selling items. A database function does the counting with the caller's own rights, so it only sees their restaurant. A reports page lets owners and managers pick a day and read the summary.

## Requirements

### Requirement: Daily summary
The database SHALL provide a `daily_sales_report` function that takes a calendar day and returns a summary of that day's sales for the caller's restaurant: the number of orders, the total sales in centavos, the orders and total for each payment method, and the best-selling items.

#### Scenario: Orders and total
- **WHEN** a restaurant has three completed orders on a day, totaling 25050, 9900, and 2000 centavos
- **THEN** the summary shows 3 orders and a total of 36950 centavos

#### Scenario: Each payment method
- **WHEN** the day has cash, GCash, and Maya sales
- **THEN** the summary lists each method that was used with its number of orders and its total, and the method totals add up to the day's total

#### Scenario: Unused methods
- **WHEN** no sale on the day used Maya
- **THEN** Maya does not appear in the list

#### Scenario: Only completed orders
- **WHEN** the day also has orders with the status `pending`, `preparing`, `ready`, or `cancelled`
- **THEN** they are not counted in any number

#### Scenario: Best sellers
- **WHEN** the day has sales of many different items
- **THEN** the summary lists the five with the highest quantity sold, each with its name, quantity, and total, highest first

#### Scenario: Ties between best sellers
- **WHEN** two items have the same quantity sold
- **THEN** the one with the higher total comes first, and then the one whose name comes first alphabetically

#### Scenario: Items are grouped by the name on the sale
- **WHEN** an item was renamed or deleted after it was sold
- **THEN** its sales still count, under the name it had when it was sold

#### Scenario: Quantity and total of an item
- **WHEN** an item was sold in several orders at the same price
- **THEN** its quantity is the sum of its quantities and its total is the sum of price times quantity

#### Scenario: A day with no sales
- **WHEN** a restaurant has no completed orders on the chosen day
- **THEN** the summary shows 0 orders, a total of 0, and empty lists, and is not an error

### Requirement: The Philippine day
The function SHALL treat a calendar day as a day in Philippine time, starting at midnight and ending just before the next midnight.

#### Scenario: Early morning
- **WHEN** a sale is made at 6:00 AM Philippine time
- **THEN** it belongs to that Philippine day, even though it is still the previous day in UTC

#### Scenario: Late evening
- **WHEN** a sale is made at 11:30 PM Philippine time
- **THEN** it belongs to that Philippine day

#### Scenario: Just after midnight
- **WHEN** a sale is made at 12:30 AM Philippine time
- **THEN** it belongs to the new day and not the one before

#### Scenario: Exactly at midnight
- **WHEN** a sale is made at exactly midnight Philippine time
- **THEN** it belongs to the day that begins at that moment

### Requirement: The report is limited to the caller's restaurant
The function SHALL run with the caller's own rights, so its numbers include only the caller's restaurant, and only a signed-in user SHALL be able to call it.

#### Scenario: Another restaurant's sales
- **WHEN** two restaurants have sales on the same day and a member of one calls the function
- **THEN** the summary counts only their own restaurant's sales

#### Scenario: User without a restaurant
- **WHEN** a signed-in user with no restaurant calls the function
- **THEN** the summary shows 0 orders and a total of 0

#### Scenario: Signed-out caller
- **WHEN** a request with no signed-in user calls the function
- **THEN** the call is rejected

### Requirement: Day is required
The function SHALL reject a call that does not name a day.

#### Scenario: No day
- **WHEN** the function is called with no day
- **THEN** the call is rejected with a clear message

### Requirement: Reports page access
A `/reports` page SHALL be available only to owners and managers.

#### Scenario: Signed-out visitor
- **WHEN** a visitor who is not signed in opens `/reports`
- **THEN** they are redirected to `/login`

#### Scenario: User without a restaurant
- **WHEN** a signed-in user with no restaurant opens `/reports`
- **THEN** they are redirected to `/onboarding`

#### Scenario: Cashier or kitchen staff
- **WHEN** a cashier or a kitchen member opens `/reports`
- **THEN** they are redirected to `/dashboard`

#### Scenario: Owner or manager
- **WHEN** an owner or manager opens `/reports`
- **THEN** the report is shown

### Requirement: Choosing the day
The page SHALL let the user choose a day, and SHALL start on today in Philippine time.

#### Scenario: Default day
- **WHEN** an owner opens `/reports` without choosing a day
- **THEN** the report for today in Philippine time is shown, and the date picker shows that date

#### Scenario: Choose a day
- **WHEN** the owner picks another date and submits
- **THEN** the report for that date is shown

#### Scenario: Invalid day in the address
- **WHEN** the address names a day that is missing, badly written, or not a real date
- **THEN** the report for today is shown

#### Scenario: Future day
- **WHEN** the owner chooses a day that has not happened yet
- **THEN** the report shows the empty state

### Requirement: What the report shows
The page SHALL show the number of orders, the total sales in pesos, the sales by payment method, and the best-selling items for the chosen day.

#### Scenario: A day with sales
- **WHEN** the chosen day has sales
- **THEN** the page shows the order count, the total in pesos, each payment method with its number of orders and its total, and the best-selling items with their quantities and totals

#### Scenario: A day without sales
- **WHEN** the chosen day has no sales
- **THEN** the page says there were no sales on that day

#### Scenario: Prices are shown in pesos
- **WHEN** a total stored as 36950 centavos is shown
- **THEN** it appears as ₱369.50

#### Scenario: Cash taken
- **WHEN** the day has cash sales
- **THEN** the cash total is shown, which is the money the till should hold from sales

### Requirement: The report agrees with the sales
The totals on the report SHALL equal the sum of the totals of the same day's sales listed on the sales page.

#### Scenario: Matching totals
- **WHEN** the same day is viewed on both pages
- **THEN** the report's total equals the sum of the listed sales' totals, and its order count equals the number of listed sales

### Requirement: Dashboard link
The dashboard SHALL link to the reports page for owners and managers, and not for cashiers or kitchen staff.

#### Scenario: Owner
- **WHEN** an owner opens the dashboard
- **THEN** a link to the reports page is shown

#### Scenario: Cashier
- **WHEN** a cashier opens the dashboard
- **THEN** no link to the reports page is shown

### Requirement: Schema lives in migration files
The function and its privileges SHALL be saved as a SQL file in `supabase/migrations/`.

#### Scenario: Structure is reproducible
- **WHEN** the migration files are applied in order to an empty database
- **THEN** the function exists, and only signed-in users may run it
