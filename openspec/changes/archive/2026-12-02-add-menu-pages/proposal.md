## Why
The menu tables exist and are protected, but nobody can use them yet. Owners and managers need a screen to build the menu, and every other staff member needs to be able to see it. This is also the first page that writes restaurant data, so it sets the pattern for every later feature screen.

## What Changes
- Add a `/menu` page that lists categories and their items for any member of the restaurant
- Let owners and managers add categories
- Let owners and managers add items with a name, a price in pesos, and an optional category
- Let owners and managers mark an item available or unavailable
- Let owners and managers delete an item
- Hide the editing controls from cashiers and kitchen staff, while the database still enforces the real rule
- Convert prices between pesos (what people type) and centavos (what is stored)
- Extend the restaurant lookup so pages can also tell the user's role
- Add a link to the menu from the dashboard
- Out of scope: editing names or prices, reordering, images, deleting categories, and the daily menu

## Impact
- New capability: menu-management
- Affected code: `src/lib/restaurant.ts`, `src/app/menu/` (new), `src/app/dashboard/page.tsx`
- Depends on: `menu-data` (tables and policies) and `restaurant-onboarding` (the lookup helper)