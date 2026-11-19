## 
The restaurants and memberships tables are locked, so a signed-in user can neither create a restaurant nor read one. Owners need a safe way to create their first restaurant, and members need to see only their own restaurant's data. This is the first real use of Row-Level Security.

## What Changes
- Add a helper function that answers "is the current user a member of this restaurant?"
- Add read policies so users see only the restaurants they belong to, and only their own memberships
- Add a `create_restaurant` function that creates a restaurant and the owner's membership in one step
- Allow only signed-in users to call that function
- Keep direct inserts, updates, and deletes on both tables blocked
- Save the SQL as a new migration file

## Impact
- New capability: restaurant-access
- Affected code: `supabase/migrations/` (new file), the Supabase database
- Later changes depend on this one: the onboarding page, and the policies on every restaurant-owned table

