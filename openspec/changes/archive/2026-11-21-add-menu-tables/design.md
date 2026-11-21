## 
The app can create restaurants, tell who belongs to which, and show each user only their own restaurant. No restaurant-owned data exists yet. The menu is the first, so the pattern chosen here will be reused for orders, inventory, and expenses.

## Goals / Non-Goals

**Goals**
- Create `categories` and `menu_items`, each owned by one restaurant
- Let every member read the menu, and only owners and managers change it
- Make cross-restaurant mistakes impossible at the database level

**Non-Goals**
- No menu screens (next change)
- No images, variations, or add-ons
- No daily menu or portion limits
- No history of price changes

## Decisions

### Prices are integer centavos
`menu_items.price_centavos` is an `integer` with a check that it is at least 0.

### Every restaurant-owned row carries restaurant_id
Both tables have a `restaurant_id uuid not null` that references `restaurants(id)` with `on delete cascade`.

### A composite foreign key keeps items in the same restaurant
`categories` gets a unique rule on `(id, restaurant_id)`. `menu_items` references that pair with a foreign key on `(category_id, restaurant_id)`.

### Deleting a category only clears the item's category
The foreign key uses `on delete set null (category_id)`.

### A role helper for write rules
`public.has_restaurant_role(target uuid, allowed text[])` returns true when the signed-in user has one of the allowed roles in that restaurant. It is `security definer` with an empty `search_path`.

### Policies per action
- `select`: any member of the restaurant
- `insert`: owner or manager, with a check on the new row
- `update`: owner or manager, on both the old and the new row
- `delete`: owner or manager
All apply `to authenticated`.

### Column-level update privileges
`restaurant_id` is excluded from the columns that signed-in users may update.

### Explicit table privileges
Revoke all privileges on both tables from `anon` and `authenticated`, then grant back only what is needed: select, insert, and delete to `authenticated`, and update on specific columns.

### Blank names are blocked by check rules
Each name column has a check that `btrim(name) <> ''`, and category names are unique per restaurant.

### Test with two users and an admin-assigned role
User A owns restaurant 1 and user B owns restaurant 2. As the admin, add B as a `cashier` in restaurant 1 and later change that role to `manager`.

## Risks
- Category names are unique by exact text, so "Drinks" and "drinks" are different. A case-insensitive rule can come later.
- A manager of two restaurants can still read and write both. That's correct for them, but the app must always say which restaurant it is acting on.
- Forgetting `to authenticated` on a policy, or granting too much, could open a table. The signed-out tests catch that.
- Table privileges differ between Supabase projects, which is why the migration sets them explicitly.