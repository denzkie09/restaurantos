## Why
The order tables and the `create_order` function exist and are tested, but nobody can use them. A cashier needs a fast screen to tap items into a cart, take payment, and finish a sale, and the owner needs to look back at what was sold. This is the core screen of the product, and it must stay safe even when a cashier double-clicks or the connection drops.

## What Changes
- Add a `/pos` page where owners, managers, and cashiers tap available menu items into a cart
- Let the cashier change quantities, remove lines, and clear the cart
- Show the cart total, take a payment method (cash, GCash, or Maya) and an amount paid, and show the change
- Record the sale by calling `create_order` from a Server Action, with a fresh client id for each cart
- Turn the function's error codes into clear messages, and never show raw database errors
- Show the real total from the database after the sale, and start a new empty cart
- Add a `/sales` page that lists the restaurant's recent sales for owners, managers, and cashiers
- Keep kitchen staff off both pages
- Add links to both pages from the dashboard
- Out of scope: discounts, printed receipts, order numbers, voids and refunds, split payments, search and paging, and offline mode

## Impact
- New capability: pos-screens
- Affected code: `src/app/pos/` (new), `src/app/sales/` (new), `src/app/dashboard/page.tsx`
- Depends on: `order-data` (the `create_order` function and the read policies), `menu-management` (menu data and the lookup helper), and the money helpers in `src/lib/money.ts`