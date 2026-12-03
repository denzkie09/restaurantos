## Why
The sales page lists every sale, but an owner closing the day wants the answer to a few questions at a glance: how much did we sell, how many orders, how much of it was cash, and what sold best. Reading a list and adding it up by hand is slow and error-prone. This report also completes the first working slice of the product: sign up, build a menu, ring up a sale, and see it in a report.

## What Changes
- Add a `daily_sales_report` database function that summarizes one day of sales for the caller's restaurant
- Count only completed orders
- Treat "a day" as a Philippine calendar day, so a sale at 11:30 PM in Cebu belongs to that day
- Return the number of orders, the total sales, the orders and total for each payment method, and the five best-selling items
- Run with the caller's own rights, so Row-Level Security limits the numbers to their own restaurant and signed-out visitors cannot call it
- Add a `/reports` page with a date picker that defaults to today in Philippine time
- Show the page to owners and managers only, and link to it from their dashboard
- Out of scope: date ranges, charts, exports, comparisons with other days, costs and profit, cash drawer counts, and sending the summary by email or message

## Impact
- New capability: sales-report
- Affected code: `supabase/migrations/` (new file), `src/app/reports/` (new), `src/app/dashboard/page.tsx`
- Depends on: `order-data` (the orders and lines), and the restaurant lookup helper