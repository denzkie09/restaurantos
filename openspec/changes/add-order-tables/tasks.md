## 1. Write the migration
- [x] 1.1 Create `supabase/migrations/20261202000000_add_order_tables.sql`
- [x] 1.2 Add `unique (id, restaurant_id)` to `menu_items`, so lines can point at the pair
- [x] 1.3 Write the `orders` table with its checks and unique rules
- [x] 1.4 Write the `order_items` table with its composite foreign keys, plus the indexes
- [x] 1.5 Write `create_order`: caller, role, and cart checks
- [x] 1.6 Finish `create_order`: price lookup, total, inserts, and duplicate handling
- [x] 1.7 Lock down who can run `create_order`
- [x] 1.8 Enable Row-Level Security, set the table privileges, and add the read policies

## 2. Apply the migration
- [ ] 2.1 Read the file against the task list, commit it, and run its SQL once in the Supabase SQL Editor
- [ ] 2.2 Confirm in the Table Editor that both tables exist with RLS enabled and one policy each

## 3. Verify against the spec
- [ ] 3.1 Set up: Cafe A (owner A) and Cafe B (owner B) created through the onboarding form, with items in each, including one unavailable item in Cafe A
- [ ] 3.2 As the admin, confirm the check rules reject a bad status, a bad payment method, a negative total, and an amount paid below the total
- [ ] 3.3 As A, record a valid sale and confirm the order, its lines, the total, the status, and the creator
- [ ] 3.4 Confirm prices come from the menu, and that renaming, repricing, or deleting an item leaves old lines unchanged
- [ ] 3.5 Confirm each invalid sale is rejected and creates nothing: empty cart, bad quantity, repeated item, unavailable item, unknown item, another restaurant's item, bad payment method, not enough paid, and a cart with one bad line
- [ ] 3.6 Confirm the same client id twice creates one order, and the same id in another restaurant is allowed
- [ ] 3.7 Delete Cafe B, make B a cashier in Cafe A, and confirm B can sell; then make B kitchen staff, a non-member, and signed out, and confirm each is rejected
- [ ] 3.8 Confirm members can read their sales, another restaurant's sales stay hidden, and signed-out requests read nothing
- [ ] 3.9 Confirm direct inserts, updates, and deletes on both tables are rejected, even for the owner
- [ ] 3.10 Confirm deleting a restaurant deletes its orders and lines
- [ ] 3.11 Delete all test data

## 4. Wrap up
- [ ] 4.1 Run `openspec validate add-order-tables`
- [ ] 4.2 Archive with `openspec archive add-order-tables`, answering Y to update the specs
- [ ] 4.3 Write a real Purpose line in the new main spec