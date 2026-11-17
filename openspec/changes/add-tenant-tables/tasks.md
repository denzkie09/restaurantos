## 1. Write the migration
- [ ] 1.1 Create the folder `supabase/migrations/` and the file `20261117000000_create_tenant_tables.sql`
- [ ] 1.2 Write the `restaurants` table (uuid id, name, created_at)
- [ ] 1.3 Write the `memberships` table (id, user_id, restaurant_id, role with CHECK, created_at, unique pair)
- [ ] 1.4 Add an index on `memberships(restaurant_id)`
- [ ] 1.5 Enable Row-Level Security on both tables

## 2. Apply the migration
- [ ] 2.1 Create the tables by running the file's SQL once in the Supabase SQL Editor
- [ ] 2.2 Confirm both tables appear in the Table Editor with the right columns

## 3. Verify against the spec
- [ ] 3.1 Insert a restaurant with only a name and confirm the id and creation time are generated
- [ ] 3.2 Create a test user in the dashboard and add a membership with role `owner`
- [ ] 3.3 Try the role `chef` and confirm the database rejects it
- [ ] 3.4 Try a duplicate membership and confirm the database rejects it
- [ ] 3.5 Delete the test restaurant and confirm its membership is deleted too
- [ ] 3.6 Confirm a request with the publishable key cannot read or write the restaurants table

## 4. Wrap up
- [ ] 4.1 Run `openspec validate add-tenant-tables`
- [ ] 4.2 Archive the change with `openspec archive add-tenant-tables`