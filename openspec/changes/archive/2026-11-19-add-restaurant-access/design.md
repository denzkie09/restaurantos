## Context
Both tenant tables have Row-Level Security on and no policies, so every client request is denied. Supabase tells our SQL who is calling through `auth.uid()`, which returns the signed-in user's id, or nothing for a visitor. This change adds the first policies and one controlled way to create a restaurant.

## Goals / Non-Goals

**Goals**
- Members read only their own restaurant and memberships
- A signed-in user can create a restaurant and becomes its owner, atomically
- Everything else stays blocked

**Non-Goals**
- No onboarding page (next change)
- No staff invitations, role changes, or leaving a restaurant
- No limit on how many restaurants one user can create

## Decisions

### A helper function for the membership question
`public.is_restaurant_member(target uuid)` returns true when the signed-in user has a membership in that restaurant. It is declared `security definer` with an empty `search_path`.

### Policies use the select wrapper
Policies call `(select auth.uid())` instead of bare `auth.uid()`.

### Read policies only, and only for signed-in users
- `restaurants`: select where `is_restaurant_member(id)`
- `memberships`: select where `user_id` equals the signed-in user
Both policies apply to the `authenticated` role.

### Writes go through one function
`public.create_restaurant(restaurant_name text)` is a `security definer` function that:
- reads the caller's id from `auth.uid()` and rejects the call if there is none
- trims the name and rejects it if it is empty
- inserts the restaurant and the owner membership in the same call
- returns the new restaurant's id

### Lock down who can call the function
Revoke `execute` on `create_restaurant` from `public` and `anon`, and grant it to `authenticated` only.

### Remove write privileges as a second layer
Revoke `insert`, `update`, and `delete` on both tables from `anon` and `authenticated`.

### Test with impersonation in the SQL Editor
Tests run inside a transaction that switches to the `authenticated` role and sets the login claims for a chosen user, then rolls back.

## Risks
- A `security definer` function runs with elevated rights. A mistake in one is a security hole, so each must have an empty `search_path`, fully qualified table names, and no user id parameter.
- Users can create unlimited restaurants. Fine for now, and to be revisited.
- Forgetting `to authenticated` on a policy could open a table to signed-out visitors. We test the signed-out case explicitly.
- Applying the migration twice produces "already exists" errors. Run it once, and fix mistakes with a new migration file.