## 1. Write the migration
- [x] 1.1 Create `supabase/migrations/20261120000000_add_menu_tables.sql`
- [x] 1.2 Write the `categories` table with its checks and unique rules
- [x] 1.3 Write the `menu_items` table with the composite foreign key
- [x] 1.4 Write the `has_restaurant_role` helper function and lock down who can run it
- [x] 1.5 Enable Row-Level Security and set the table privileges
- [x] 1.6 Write the read policies
- [x] 1.7 Write the insert, update, and delete policies

## 2. Apply the migration
- [x] 2.1 Check the file against the task list, commit it, and run its SQL once in the Supabase SQL Editor
- [x] 2.2 Confirm in the Table Editor that both tables exist with RLS enabled and their policies listed

## 3. Verify against the spec
- [ ] 3.1 Set up the test data: user A owns a restaurant, user B owns a second one, and B is added as a `cashier` in A's restaurant
- [ ] 3.2 Confirm the column types: `price_centavos` is an integer, and the tables show their checks
- [ ] 3.3 As A, create a category and an item, and confirm the defaults (sort order 0, available true)
- [ ] 3.4 Confirm a blank category name, a blank item name, and a negative price are rejected
- [ ] 3.5 Confirm a duplicate category name in the same restaurant is rejected, and the same name in another restaurant is allowed
- [ ] 3.6 Confirm an item cannot use a category from another restaurant
- [ ] 3.7 Confirm deleting a category keeps its items with no category
- [ ] 3.8 Confirm the role helper answers yes for a manager, no for a cashier, and no for another restaurant
- [ ] 3.9 As the cashier, confirm reading the menu works and inserting, updating, and deleting are rejected
- [ ] 3.10 As B in B's own restaurant, confirm B sees only B's menu there, and cannot insert into a restaurant B does not belong to
- [ ] 3.11 As a manager, confirm inserting works, and moving an item to another restaurant is rejected
- [ ] 3.12 Confirm signed-out requests read nothing and cannot insert
- [ ] 3.13 Confirm deleting a restaurant deletes its menu
- [ ] 3.14 Delete all test data

## 4. Wrap up
- [ ] 4.1 Run `openspec validate add-menu-tables`
- [ ] 4.2 Archive with `openspec archive add-menu-tables`, answering Y to update the specs
- [ ] 4.3 Write a real Purpose line in the new main spec