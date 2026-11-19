## 1. Write the migration
- [x] 1.1 Create `supabase/migrations/20261119000000_add_restaurant_access.sql`
- [x] 1.2 Write the `is_restaurant_member` helper function
- [x] 1.3 Write the read policies for `restaurants` and `memberships`
- [x] 1.4 Write the `create_restaurant` function
- [x] 1.5 Lock down who can run the function
- [x] 1.6 Revoke direct write privileges on both tables

## 2. Apply the migration
- [x] 2.1 Commit the file, then run its SQL once in the Supabase SQL Editor
- [x] 2.2 Confirm in the Table Editor that both tables still show RLS enabled and now list their policies

## 3. Verify against the spec
- [x] 3.1 Create a second test user in Authentication and note both users' ids
- [x] 3.2 As user A, call `create_restaurant` and confirm one restaurant and one owner membership appear
- [x] 3.3 As user A, confirm the restaurant and own membership can be read
- [x] 3.4 As user B (no restaurant), confirm no restaurants and no memberships can be read
- [x] 3.5 As user B, create a second restaurant, then confirm each user sees only their own
- [x] 3.6 Confirm `is_restaurant_member` answers yes for a member and no for a non-member
- [x] 3.7 Confirm an empty or blank name is rejected and nothing is created
- [x] 3.8 Confirm a signed-out caller cannot read restaurants or call `create_restaurant`
- [x] 3.9 Confirm a direct insert into `restaurants` or `memberships` is rejected
- [x] 3.10 Delete all test restaurants

## 4. Wrap up
- [x] 4.1 Run `openspec validate add-restaurant-access`
- [x] 4.2 Archive with `openspec archive add-restaurant-access`, answering Y to update the specs
- [x] 4.3 Write a real Purpose line in the new main spec