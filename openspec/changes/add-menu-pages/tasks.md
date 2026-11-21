## 1. Money helpers
- [x] 1.1 Create `src/lib/money.ts` with `pesosToCentavos`, which turns typed text into whole centavos or null
- [x] 1.2 Add `formatCentavos` to the same file, which turns centavos into a display string like ₱65.00

## 2. Lookup includes the role
- [ ] 2.1 Change `getCurrentRestaurant` in `src/lib/restaurant.ts` to also return the user's role
- [ ] 2.2 Check that the dashboard and the onboarding page still behave as before

## 3. Server Actions
- [ ] 3.1 Create `src/app/menu/actions.ts` with an `addCategory` action
- [ ] 3.2 Add an `addMenuItem` action that converts the price and validates the name
- [ ] 3.3 Add a `setAvailability` action
- [ ] 3.4 Add a `deleteMenuItem` action
- [ ] 3.5 Turn known database errors into friendly messages, and call `revalidatePath` after each write

## 4. Forms
- [ ] 4.1 Create `src/app/menu/add-category-form.tsx` using `useActionState`
- [ ] 4.2 Create `src/app/menu/add-item-form.tsx` with name, price, and category fields

## 5. Menu page
- [ ] 5.1 Create `src/app/menu/page.tsx` with a page shell and a `Suspense` child that starts with `connection()`
- [ ] 5.2 Redirect signed-out visitors to `/login` and users with no restaurant to `/onboarding`
- [ ] 5.3 Fetch categories and items together with `Promise.all`, and group the items by category
- [ ] 5.4 Show prices in pesos and mark unavailable items
- [ ] 5.5 Show the forms and buttons only to owners and managers

## 6. Dashboard link
- [ ] 6.1 Add a link to `/menu` on the dashboard

## 7. Verify against the spec
- [ ] 7.1 Set up: user A creates Cafe A, and user B creates Cafe B, both through the onboarding form
- [ ] 7.2 As A, open `/menu` and confirm the empty menu shows the forms
- [ ] 7.3 Add a category, then try a blank name and a duplicate name
- [ ] 7.4 Add items with the prices 65, 120.50, and no category, and confirm they show as ₱65.00, ₱120.50, and under Uncategorized
- [ ] 7.5 Try the prices empty, -5, abc, 12.345, and 1,5, and confirm each is refused with a clear message
- [ ] 7.6 Confirm in the SQL Editor that the stored prices are 6500 and 12050
- [ ] 7.7 Mark an item unavailable, reload, and confirm it stays unavailable
- [ ] 7.8 Delete an item and confirm it disappears
- [ ] 7.9 As B in a private window, confirm B sees only Cafe B's menu and A's items never appear
- [ ] 7.10 Make B a cashier in the SQL Editor, and confirm B sees the menu with no editing controls
- [ ] 7.11 Temporarily force the controls on for a cashier, submit a change, and confirm the database rejects it with a general message
- [ ] 7.12 Confirm the signed-out redirect for `/menu`, and a user with no restaurant going to `/onboarding`
- [ ] 7.13 Delete the test data

## 8. Wrap up
- [ ] 8.1 Run `openspec validate add-menu-pages`
- [ ] 8.2 Archive with `openspec archive add-menu-pages`, answering Y to update the specs
- [ ] 8.3 Write a real Purpose line in the new main spec