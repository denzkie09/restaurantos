## Why
A restaurant cannot take orders until it has a menu. The menu is the first data that belongs to a restaurant, and it sets the pattern every later table will follow: each row carries a restaurant id, members of that restaurant can read it, and only the right roles can change it.

## What Changes
- Add a `categories` table (for example "Rice meals", "Drinks")
- Add a `menu_items` table with a name, a price, an availability flag, and an optional category
- Store prices as whole centavos (an integer), never as decimals
- Add a helper function that answers "does the current user have one of these roles in this restaurant?"
- Members can read their restaurant's menu; only owners and managers can create, change, or delete it
- Block cross-restaurant mistakes: an item cannot point at another restaurant's category
- Save the SQL as a migration file
- Out of scope: the menu screens, images, variations, and the daily menu with portion limits

## Impact
- New capability: menu-data
- Affected code: `supabase/migrations/` (new file), the Supabase database
- Later changes depend on this one: the menu pages, the POS, and orders