## Context
The menu tables, the role helper, and the write policies exist and are tested. The app can tell who is signed in and which restaurant they belong to, but the lookup doesn't return the user's role, and no page lists or edits the menu.

## Goals / Non-Goals

**Goals**
- A `/menu` page that any member can read
- Add category, add item, toggle availability, and delete item for owners and managers
- Exact conversion between pesos and centavos
- Friendly errors, with the real rules enforced by the database

**Non-Goals**
- No editing of names or prices, no reordering, no images
- No deleting categories (its items would need a decision)
- No daily menu or portion limits

## Decisions

### The lookup returns the role too
`getCurrentRestaurant` queries the user's own `memberships` row and embeds the restaurant, returning `{ id, name, role }`.

### Pesos in the form, centavos in the database
A function in `src/lib/money.ts` turns the typed text into a whole number of centavos by splitting it at the decimal point and doing integer arithmetic. It accepts only digits with at most two decimals and at most seven whole digits, and returns null for anything else.

### Display with Intl.NumberFormat
A second function formats centavos for display using `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })` on the value divided by 100.

### The page reads live data inside Suspense
`/menu` follows the dashboard pattern: a plain page shell, and a child component wrapped in `Suspense` that starts with `await connection()`.

### Two queries, run together
The page fetches categories (ordered by sort order, then name) and items (ordered by name) with `Promise.all`, then groups items by category in plain JavaScript.

### Editing controls are decided on the server
The page computes `canEdit` from the role (`owner` or `manager`) and only renders the forms and buttons when it is true.

### Server Actions for each change
Four actions: add category, add item, set availability, and delete item. Each one gets the current restaurant from the session, never from the form.

### Friendly messages for known errors
The actions turn a unique-rule error (code `23505`) into "That name already exists" and a policy error (code `42501`) into "You don't have permission to do that". Any other error is logged on the server and shown as a general message.

### Refresh after every write
Each action calls `revalidatePath('/menu')` before it returns.

### Small client forms with useActionState
The add-category and add-item forms are client components using `useActionState`, with a button that disables itself while pending. The availability and delete buttons are plain forms that call actions directly.

### Test the database layer by forcing the controls on
To prove that the database blocks a cashier, log in as a cashier and temporarily force `canEdit` to true, then submit a change.

## Risks
- If the lookup change is wrong, the dashboard and onboarding pages break too, because they use the same helper. Test both after changing it.
- A user can still own several restaurants through other tools. The helper returns the oldest membership.
- Two staff editing at once see each other's changes only after a reload.
- Deleting an item will matter when orders exist, because old orders must still show what was sold. The POS change will copy the item's name and price onto each order line to cover that.
- Forgetting `connection()` brings back the prerendering error.

