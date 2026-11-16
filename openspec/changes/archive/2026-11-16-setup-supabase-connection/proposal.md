## Why

Every later feature (login,menu,POS) needs a database. The app must be connected to a Supabase project before any of them can be built.

## What Changes

- Create a Supabase project for RestaurantOS
- Install the Supabase client libraries
- Add environment variables for the project URL and public key
- Add helper files that create a Supabase client for the browser and the server
- Add a test page that confirms the connection works

## Impact
- New capability: database-connection
- Affected code: package.json, .env.local, src/lib/supabase/