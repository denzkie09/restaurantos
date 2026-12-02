## Context
The menu, roles, and access rules exist and are tested. No sales data exists yet. This is the first table that holds money, so the rules here must be stricter than for the menu: nothing is written except through one function, and every number is computed by the database.

## Goals / Non-Goals

**Goals**
- Store sales, their lines, and their payment
- Record a whole sale in one step, atomically
- Never trust a price, a total, a restaurant, or a user id sent by the browser
- Make submitting the same sale twice harmless

**Non-Goals**
- No screens, discounts, split payments, order numbers, receipts, or voids
- No kitchen status transitions (the column exists, the function records `completed`)
- No offline mode, though the duplicate-sale rule is its foundation

## Decisions

### Money is integer centavos everywhere
`total_centavos`, `amount_paid_centavos`, and `unit_price_centavos` are integers with checks that they are not negative, and the amount paid must be at least the total.
- Whole numbers add up exactly. Change given to a customer is paid minus total, computed by the screen, and only the amount paid is stored.

### Order lines copy the sale
`order_items` stores `name_snapshot`, `unit_price_centavos`, and `quantity` on each line. Its link to the menu item is optional and is cleared if the item is deleted.
- History must not change when the menu does. The link is kept only so reports can later group sales by item.

### Tables, constraints, and indexes
- `orders`: `id`, `restaurant_id` (cascade), `client_id`, `status` (check list, default `completed`), `payment_method` (check list), `total_centavos`, `amount_paid_centavos`, `created_by` (references `auth.users`, set null if the user is deleted), `created_at`.
- `unique (restaurant_id, client_id)` on `orders` makes the client id unique per restaurant.
- `unique (id, restaurant_id)` on `orders`, and the same on `menu_items`, so the composite foreign keys below have something to point at.
- `order_items`: `id`, `order_id`, `restaurant_id`, `menu_item_id`, `name_snapshot` (not blank), `unit_price_centavos`, `quantity` (1 to 99).
- `(order_id, restaurant_id)` references `orders (id, restaurant_id)` with cascade. `(menu_item_id, restaurant_id)` references `menu_items (id, restaurant_id)` with `on delete set null (menu_item_id)`.
- Indexes on `orders (restaurant_id, created_at desc)` for the sales history, and on `order_items (order_id)`.
- The migration must first add `unique (id, restaurant_id)` to `menu_items`. A foreign key can only point at columns that carry a unique rule, and the menu table only had one on `id` alone.

### Composite foreign keys keep lines in one restaurant
This is the same trick as category and item. A line cannot point at an order or a menu item from another restaurant, because the pair would not exist.

### One function records the sale
`public.create_order(client_id uuid, payment_method text, amount_paid_centavos integer, items jsonb)` is `security definer` with an empty `search_path`, all tables written with their schema.
- It reads the caller from `auth.uid()` and finds their restaurant and role from their oldest membership. This is the same rule as the app's lookup helper, so both agree.
- It rejects callers whose role is not `owner`, `manager`, or `cashier`. Kitchen staff, non-members, and signed-out callers fail here.
- `items` is a JSON list like `[{"menu_item_id": "...", "quantity": 2}]`. It holds ids and quantities only. There is no field for a price.
- It checks the list is a non-empty array, quantities are 1 to 99, and no item appears twice.
- It joins the list to `menu_items` **inside the caller's restaurant** to get each name and price. If any item is missing, belongs to another restaurant, or is unavailable, the whole sale is rejected.
- It computes the total from the looked-up prices, checks the payment method and that the amount paid covers the total, and inserts the order and its lines.
- Everything runs as one statement block inside one transaction, so a failure rolls back every row.

### Rejections have stable codes
Each rejection raises an exception whose message starts with a short code, like `empty_cart:` or `item_unavailable:`.
- The screen's Server Action can match on the code to show a friendly sentence. Anything else is logged on the server and shown as a general error.

### Duplicate sales are harmless
The order is inserted with `on conflict (restaurant_id, client_id) do nothing`. If nothing was inserted, the function returns the id of the existing order and stops, without writing lines again.
- This is safe even when two identical requests arrive at the same moment, because the unique rule decides which one wins and the other reads the winner's id.
- The same client id in a different restaurant does not conflict, because uniqueness is per restaurant.

### Privileges and policies
- Revoke all privileges on both tables from `anon` and `authenticated`, then grant `select` to `authenticated` only. With no write privileges, a direct insert, update, or delete fails with "permission denied" before any policy runs.
- Row-Level Security is on, with one `select` policy per table for any member of the restaurant, using the existing `is_restaurant_member` helper. There are no write policies.
- Revoke execute on `create_order` from `public` and `anon`, and grant it to `authenticated`.
- The function runs with its owner's rights, so it can write even though users cannot.

### Test with impersonation
Tests impersonate users in the SQL Editor, as before. Roles are changed by the admin SQL. Each user has one membership, so there is no ambiguity about which restaurant the function picks.

## Risks
- The function uses a user's oldest membership. A user with several restaurants cannot choose which one to sell in. Fine for the MVP, and it needs a real answer when multi-restaurant users exist.
- A retry with the same client id but a different cart returns the first order and ignores the new cart. The screen must generate a fresh id for every new cart.
- A client id sent twice quickly is safe, but a client that reuses ids for different sales would lose sales. The screen must never reuse one.
- Deleting a menu item clears the link on old lines. Reports by item will not count those sales, though totals stay correct.
- `security definer` functions run with elevated rights. This one has an empty `search_path`, schema-qualified tables, no user id or restaurant id parameter, and execute rights only for signed-in users.
- A price stored on the line is what the customer paid. If the owner fixes a wrong price later, old sales keep the old price on purpose.