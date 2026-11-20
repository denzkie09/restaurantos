## Context
The database has a `create_restaurant` function and read policies that show each user only their own restaurant. The app can already tell who is signed in, but no page calls the function, and no code asks "which restaurant does this user belong to?"

## Goals / Non-Goals

**Goals**
- An onboarding page that creates a restaurant through `create_restaurant`
- One reusable lookup for the signed-in user's restaurant
- Routing rules between `/onboarding` and `/dashboard`

**Non-Goals**
- No staff invitations, restaurant switching, or settings pages
- No limit on the number of restaurants per user (the app assumes one)
- No maximum name length yet

## Decisions

### Call the function with supabase.rpc
The Server Action calls `supabase.rpc('create_restaurant', { restaurant_name: name })`.

### Validate the name in the action first, then let the database decide the rest
The action trims the name and returns a friendly message if it is empty, without calling the database. Any error the database still returns is logged on the server, and the user sees a general message.

### One lookup helper: getCurrentRestaurant
A function in `src/lib/restaurant.ts` returns the signed-in user's restaurant, or null when there is none. It reads the user's own membership and the restaurant attached to it.

### Routing checks live in the pages, not the proxy
The proxy still checks only whether someone is signed in. The onboarding and dashboard pages decide whether a user has a restaurant and redirect accordingly.

### Pages that read the user call connection() first
Pages that run Supabase code outside a form submit begin with `await connection()` inside their `Suspense` child.

### Redirect after a successful create
After the function succeeds, the action calls `redirect('/dashboard')`, placed outside any `try/catch`.

### Use two users to test isolation through the app
Tests use the two existing test accounts, each creating a restaurant through the form, and then checking that each dashboard shows only its own.

## Risks
- Nothing stops a user from creating several restaurants, for instance by calling the function from another tool. The app assumes one, and `getCurrentRestaurant` returns the oldest. This will need a real rule later.
- There is no maximum name length, so an extremely long name is accepted.
- A `catch` placed around `redirect` would stop the redirect from working.
- Forgetting `connection()` on a page reproduces the prerendering error from earlier.

