## 1. Write the migration
- [x] 1.1 Create `supabase/migrations/20261203000000_add_daily_sales_report.sql`
- [x] 1.2 Write `daily_sales_report`: the day check, the caller's restaurant, and the Philippine day range
- [x] 1.3 Add the order count, the total, the list by payment method, and the five best sellers
- [x] 1.4 Return one `jsonb` summary, with empty lists and zeros for an empty day
- [x] 1.5 Lock down who can run the function

## 2. Apply the migration
- [ ] 2.1 Read the file against the task list, commit it, and run its SQL once in the Supabase SQL Editor
- [ ] 2.2 Confirm in the Database, Functions list that `daily_sales_report` exists

## 3. Verify the function against the spec
- [ ] 3.1 Set up: Cafe A (owner A, with B as a cashier), Cafe Z owned by nobody, and test orders inserted as the admin with exact times, including a cancelled and a pending order
- [ ] 3.2 Confirm the order count and total, and compare them with a plain `sum` and `count` query
- [ ] 3.3 Confirm the list by payment method, that its totals add up to the day's total, and that an unused method is missing
- [ ] 3.4 Confirm only completed orders count
- [ ] 3.5 Confirm the best sellers: five at most, highest quantity first, ties broken by total and then name, quantities summed across orders
- [ ] 3.6 Confirm a renamed or deleted item still counts under the name it had when sold
- [ ] 3.7 Confirm a day with no sales returns zeros and empty lists
- [ ] 3.8 Confirm the Philippine day at the edges: 11:30 PM, 12:30 AM, exactly midnight, and one moment before midnight
- [ ] 3.9 Confirm another restaurant's sales are never counted, and a user with no restaurant gets zeros
- [ ] 3.10 Confirm a signed-out call and a call with no day are both rejected

## 4. Access helper
- [ ] 4.1 Add `canViewReports(role)` to `src/lib/restaurant.ts`, true for owner and manager

## 5. Reports page
- [ ] 5.1 Create `src/app/reports/page.tsx` with the access checks and the day read from the address
- [ ] 5.2 Fall back to today in Philippine time when the day is missing or invalid
- [ ] 5.3 Call `daily_sales_report` and read its result defensively
- [ ] 5.4 Show the date picker, the order count, the total, the methods, the best sellers, and the empty state

## 6. Dashboard link
- [ ] 6.1 Show a link to `/reports` for owners and managers only

## 7. Verify the page against the spec
- [ ] 7.1 Access: signed out goes to `/login`; a user with no restaurant goes to `/onboarding`; a cashier and kitchen member go to `/dashboard`; an owner and a manager see the report
- [ ] 7.2 Default day: today in Philippine time, with the picker showing it
- [ ] 7.3 Choose another day with the picker, and confirm the numbers change
- [ ] 7.4 Invalid days in the address (`abc`, `2026-02-31`, nothing) fall back to today
- [ ] 7.5 A future day shows the empty state
- [ ] 7.6 Totals are shown in pesos, and the cash total is shown
- [ ] 7.7 The report matches the sales page for the same day: the order count and the total
- [ ] 7.8 A sale made on `/pos` appears in today's report after a reload
- [ ] 7.9 Dashboard links: an owner and a manager see Reports, a cashier does not
- [ ] 7.10 Delete the test data

## 8. Wrap up
- [ ] 8.1 Run `openspec validate add-daily-report`
- [ ] 8.2 Archive with `openspec archive add-daily-report`, answering Y to update the specs
- [ ] 8.3 Write a real Purpose line in the new main spec