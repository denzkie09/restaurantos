## Why

RestaurantOS serves many restaurants from one database. Every restaurant-owned record needs a clear owner, and each user needs a defined role in their restaurant. Without these tables, no later feature (menu, POS, orders) can keep one restaurant's data separate from another's.

## What Changes
- Add a `restaurants` table (one row per restaurant)
- Add a `memberships` table linking users to restaurants with a role (owner, manager, cashier, kitchen)
- Enable Row-Level Security on both tables so they deny all access by default
- Store the SQL as a migration file in the 

## Impact
- New capability: tenant-model
- Affected code: supabase/migrations/ (new folder), the Supabase database
- Later changes depend on this one: authentication, access policies, and every restaurant-owned table