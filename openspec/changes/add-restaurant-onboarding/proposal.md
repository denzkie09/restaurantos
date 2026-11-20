## 
A new account is only a login. The database can now create restaurants and enforce who sees them, but no screen calls it. Owners need a first-run page to name their restaurant, and the app needs to know which restaurant belongs to the signed-in user so every later feature can show the right data.

## What Changes
- Add an onboarding page where a signed-in user enters a restaurant name
- Call the `create_restaurant` database function from a Server Action
- Show friendly messages when the function rejects a name or fails
- Send signed-in users who have no restaurant to the onboarding page
- Send users who already have a restaurant away from the onboarding page
- Show the restaurant's name on the dashboard
- Out of scope: more than one restaurant per user, switching restaurants, inviting staff

## Impact
- New capability: restaurant-onboarding
- Affected code: `src/app/onboarding/` (new), `src/app/dashboard/page.tsx`
- Depends on: `restaurant-access` (the `create_restaurant` function and the read policies)