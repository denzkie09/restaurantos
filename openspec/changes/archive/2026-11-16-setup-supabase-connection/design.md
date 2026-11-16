## Context

RestaurantOS is a multi-tenant app. Every restaurant's data lives in one Supabase Postgres database, so the database connection must work in both browser and server code, and the server side must know who is signed in.

## Goals / Non-Goals
**Goals**
- Connect the Next.js app to Supabase
- Provide one browser client and one server client
- Prove the connection works with a check page

**Non-Goals**
- No tables, login, or Row-Level Security yet (later changes)

## Decisions

### Use the @supabase/ssr package
Next.js code runs in the browser and on the server, and each needs different cookie handling. The `@supabase/ssr` package provides a browser client and a server client that keep the login session in cookies.

### Two client files in src/lib/supabase/
- `client.ts` creates the browser client
- `server.ts` creates the server client

### Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`: the project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the publishable key, which is safe to expose in the browser

### Create the server client on every request
The server client is created inside a function each time it's needed, not stored in a global variable.

## Risks
- Mistyped environment variable names cause confusing errors. The connection check page is there to catch this early.
- Keys committed to Git are a security risk. `.env.local` must stay ignored.