## Why
A restaurant cannot run its counter on a menu alone. Cashiers need to ring up a sale, take payment, and have it recorded so the owner can see what was sold. Money records are the most sensitive data in the system, so the rules that protect them should exist, and be tested, before any screen touches them.

## What Changes
- Add an `orders` table: one row per sale, with a status, a total, and the payment method and amount
- Add an `order_items` table: the lines of a sale, each copying the item's name and price at the time of sale
- Add a `create_order` function that records a whole sale in one step, so an order and its lines are saved together or not at all
- The function reads prices and availability from the menu itself, and never trusts a price sent from the browser
- The function takes a client-generated id, so submitting the same sale twice (a double click, a retry) creates only one order
- Owners, managers, and cashiers can make a sale. Kitchen staff cannot
- Every member can read orders. Nobody can write to the tables directly
- Save the SQL as a migration file
- Out of scope: the screens, discounts, split payments, order numbers and receipts, kitchen status changes, voids and refunds, and offline mode

## Impact
- New capability: order-data
- Affected code: `supabase/migrations/` (new file), the Supabase database
- Depends on: `menu-data` (items and prices) and `restaurant-access` (membership and role checks)
- Later changes depend on this one: the POS screens, order management, and the sales report