## Context
Supabase Auth already stores accounts and issues login sessions, which the browser keeps in cookies. The app needs pages for sign-up, login, and logout, and every request needs a fresh, verified session so server code knows who is calling. The Supabase clients from the first change are already in place.

## Goals / Non-Goals

**Goals**
- Sign up, log in, and log out with email and password
- Refresh the session on every request
- Protect `/dashboard` on the server

**Non-Goals**
- No restaurant or membership creation (next change)
- No password reset, social login, or email templates
- No access policies (a later change)

## Decisions

### Server Actions for the forms
Sign-up, login, and logout are Server Actions: functions that run on the server and are called from a form.

### Forms are small client components using useActionState
Each form is a client component that uses React's `useActionState` to show the action's error message without changing the URL.

### Verify users with getClaims, never getSession on the server
Server code calls `supabase.auth.getClaims()` to find out who is signed in.

### Session refresh in src/proxy.ts
A `proxy.ts` file in `src/` runs before every request. It calls a helper in `src/lib/supabase/proxy.ts` that refreshes the session and writes the new cookies to the response.

### Two layers of protection for the dashboard
The proxy redirects signed-out visitors to `/login`, and the dashboard page checks the user again on its own.

### Email confirmation off during development
Turn off "Confirm email" in the Supabase Auth settings while building, and turn it back on with a real email provider before launch.

### Logout is a POST form
The logout button is a form with a Server Action, not a plain link.

## Risks
- Because `/login` and `/signup` must stay open, the proxy needs an explicit list of public paths. A mistake there could cause a redirect loop.
- Pages that read cookies or other live data must sit inside `Suspense`, like the connection check page did. Forgetting it causes the prerendering error you saw earlier.
- A weak minimum password length invites weak passwords. Set the minimum to 8 in the Supabase Auth settings.