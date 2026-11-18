## Why
Restaurant owners need to create an account and sign in before any restaurant feature can exist. Supabase stores accounts and login sessions, but the app still needs pages to sign up and log in, and a way for server code to know who is signed in on every request.

## What Changes
- Add a sign-up page using email and password
- Add a login page
- Add a logout button
- Add a proxy file that refreshes the login session on each request
- Add a protected page that only signed-in users can open
- Out of scope: creating the restaurant and owner membership (the next change)

## Impact
- New capability: authentication
- Affected code: `src/app/signup/`, `src/app/login/`, `src/app/dashboard/`, a proxy file at the project root, `src/lib/supabase/`
- Supabase dashboard: email confirmation setting

