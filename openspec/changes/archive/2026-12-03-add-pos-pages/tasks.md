## 1. Access helper
- [x] 1.1 Add `canSell(role)` to `src/lib/restaurant.ts`, true for owner, manager, and cashier

## 2. Server Action
- [x] 2.1 Create `src/app/pos/actions.ts` with a `completeSale` action and a table of friendly messages by error code
- [x] 2.2 Validate the input again on the server: items, quantities, payment method, and amount in pesos
- [x] 2.3 Call `create_order` with only ids, quantities, method, amount in centavos, and the client id
- [x] 2.4 Read the recorded order and return its real total and amount paid
- [x] 2.5 Turn error codes into messages, log anything unknown, and refresh `/sales`

## 3. POS screen (client component)
- [x] 3.1 Create `src/app/pos/pos-screen.tsx` with the menu grid grouped by category and the cart state
- [x] 3.2 Add the cart lines with quantity buttons, a remove button, a clear button, and the total
- [x] 3.3 Add the payment method, the amount paid, the exact-amount button, and the change line
- [x] 3.4 Add the lazy client id, its reset on cart changes, and the complete-sale button with its pending state
- [x] 3.5 Show the error message, keep the cart on a refusal, and show the confirmation after a sale

## 4. POS page
- [x] 4.1 Create `src/app/pos/page.tsx` with access checks and the menu query
- [x] 4.2 Redirect signed-out visitors, users with no restaurant, and kitchen staff

## 5. Sales page
- [x] 5.1 Create `src/app/sales/page.tsx` with the same access checks
- [x] 5.2 Read the latest 50 orders with their lines, newest first
- [x] 5.3 Show times in Philippine time, with a message when there are no sales

## 6. Dashboard links
- [x] 6.1 Show links to the POS and the sales page for owners, managers, and cashiers only

## 7. Verify against the spec
- [x] 7.1 Set up: user A creates Cafe A through onboarding and builds a menu on `/menu` with a category, three available items, and one unavailable item; user B creates Cafe B with one item
- [x] 7.2 Access: signed out goes to `/login`; a user with no restaurant goes to `/onboarding`; a kitchen member goes to `/dashboard`; a cashier sees the POS
- [x] 7.3 Menu: grouping, uncategorized items, the unavailable item cannot be added, and A never sees Cafe B's items
- [x] 7.4 Cart: add, tap again, quantity buttons, the 99 limit, remove, clear, and the total in pesos
- [x] 7.5 Payment: change, not enough paid, exact amount, and invalid amounts (empty, -5, abc, 12.345)
- [x] 7.6 Complete a valid sale and confirm the confirmation, the empty cart afterward, and the order in the SQL Editor
- [x] 7.7 Confirm the request payload carries no prices, restaurant id, or user id
- [x] 7.8 Price changed while open: edit a price in the SQL Editor after loading the POS, then complete the sale, and confirm the real total is shown
- [x] 7.9 Payment no longer covers the total: raise a price so the paid amount falls short, and confirm the refusal and the kept cart
- [x] 7.10 Item disabled or deleted while open: confirm the friendly message and the kept cart
- [x] 7.11 Double click: temporarily slow the action, click twice, and confirm one order
- [x] 7.12 Retry of the same cart reuses the id and a changed cart gets a new one
- [x] 7.13 Kitchen submits a sale directly: temporarily remove the page redirect, submit as kitchen, and confirm the database refuses with a clear message
- [x] 7.14 Unexpected error: temporarily break the function name, and confirm the general message with the real error in the terminal
- [x] 7.15 Sales page: ordering, time zone, lines, empty state, own restaurant only, and the redirects
- [x] 7.16 Dashboard links appear for a cashier and not for kitchen staff
- [x] 7.17 Delete the test data

## 8. Wrap up
- [ ] 8.1 Run `openspec validate add-pos-pages`
- [ ] 8.2 Archive with `openspec archive add-pos-pages`, answering Y to update the specs
- [ ] 8.3 Write a real Purpose line in the new main spec