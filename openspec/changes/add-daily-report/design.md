## Context
Orders and their lines exist, are protected by Row-Level Security, and are shown on the sales page as a list. Nothing summarizes them. Every earlier database function used elevated rights because it had to write. This one only reads, so it can run with the caller's own rights, which is safer.

## Goals / Non-Goals

**Goals**
- One small summary of a single day, computed by the database
- A correct Philippine day, including the edges at midnight
- A report page for owners and managers

**Non-Goals**
- No date ranges, charts, exports, comparisons, costs, profit, or cash drawer counts
- No messages or emails, which belong to a later change
- No new tables

## Decisions

### One function returns one jsonb summary
`public.daily_sales_report(p_day date)` returns a `jsonb` value shaped like this:
- `day`: the date asked for, as text
- `order_count` and `total_centavos`: whole numbers
- `by_method`: a list of `{ payment_method, order_count, total_centavos }`, highest total first
- `top_items`: a list of `{ name, quantity, total_centavos }`, at most five

Lists are empty arrays, never null, so the page can always loop over them. A day with no sales returns zeros and two empty lists.
- One request and one small result is much cheaper than loading every order into the page and adding them up in JavaScript.
- `jsonb` carries a nested result in one value. Numbers inside it arrive in the browser as ordinary numbers, which is safe for any realistic total.

### The function runs with the caller's own rights
It is `security invoker`, which is the default, written out so the choice is visible. It is also `stable` and has an empty `search_path`, with every table written with its schema.
- Row-Level Security applies to the queries inside it, so it cannot see another restaurant's orders even if the function has a mistake. The earlier functions had to bypass it to write, and this one has no reason to.
- It reads the caller's membership to find their restaurant. A user may read their own memberships, so this works under their own rights.

### The restaurant is the caller's oldest membership
The function picks the restaurant the same way the app's lookup helper does: the oldest membership of the signed-in user. If there is none, it returns the zero summary.
- Filtering by this restaurant explicitly means a user with several memberships gets one restaurant's numbers and not a mixture.
- Signed-out callers are stopped before the function starts, because execute is revoked from `public` and `anon` and granted to `authenticated`.

### A Philippine day is a time range
The function builds the range from the date: the start is `p_day` at midnight in the Asia/Manila zone, and the end is the next day's midnight in the same zone. Orders count when `created_at >= start` and `created_at < end`.
- Converting the **range** and not each order's time means the database can use the existing index on `(restaurant_id, created_at desc)`. Converting every row's time into a date would force it to read every order.
- Midnight itself belongs to the day that begins there, because the start is included and the end is not. Every moment therefore belongs to exactly one day.
- The Philippines has no daylight saving time, so a day is always 24 hours.

### Only completed orders count
Every query filters on `status = 'completed'`.
- The POS only creates completed orders today. The kitchen workflow will create pending ones later, and unfinished or cancelled orders must not count as sales.

### Best sellers group by the name on the sale
Items are grouped by `name_snapshot`, ordered by quantity (highest first), then total (highest first), then name, and cut to five.
- A deleted item has no link to the menu, and a renamed item should count under what it was called when it sold. The ordering by total and then name makes the result the same every time, even when quantities tie.
- Two different menu items with the same name would merge into one row. That is accepted, because a menu with two identical names is a mistake anyway.

### Money stays in whole centavos
Sums are computed as `bigint` and returned as numbers in centavos. The page converts them to pesos only for display, with the same formatter as everywhere else.

### Missing day is an error
A null day raises `missing_day:`, in the same code-prefixed style as the order function. The page never sends a null, so this only protects direct callers.

### The page reads the day from the address
`/reports?day=2026-12-03`. The page validates the text with a pattern and by checking that the date round-trips, so `2026-02-31` and `abc` are rejected. Anything invalid falls back to today in Philippine time, which is computed with `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' })` because that format is already year-month-day.
- A plain form with the method GET and a date input changes the address and needs no JavaScript.
- Today is calculated on the server, in Philippine time, so the default is right whatever the server's own clock zone is.
- The page receives the address parameters as a promise and awaits them inside its `Suspense` child, after `connection()`.
- A future date is not an error. It simply produces the empty report.

### Access rule is one helper
`canViewReports(role)` in `src/lib/restaurant.ts` is true for `owner` and `manager`. The page and the dashboard both use it.
- Hiding the report from cashiers is a page-level product choice. Every member can read the orders in the database, so a cashier could still add them up another way.

### Dates are shown without shifting
The heading is built from the day text by parsing it as UTC midnight and formatting it with the UTC zone, so it never slips to the day before in a zone behind UTC.

### Tests that need setup
- Insert test orders as the admin with explicit `created_at` values around midnight in Philippine time, plus a cancelled order and another restaurant's order.
- Compare the report's numbers with a plain `sum` and `count` query run by hand.
- Compare the page against the sales page for the same day.

## Risks
- A user with several memberships sees only the oldest restaurant's report, the same as the rest of the app.
- Revenue is readable by cashiers through other routes in the database. The page-level restriction is a convenience, and narrowing it would be a separate change that also affects the sales page.
- Orders with other statuses are excluded, so the report will need review when the kitchen workflow starts creating them.
- Merging items with identical names is accepted.
- `jsonb` numbers have no type of their own, so the page must treat the result as untrusted shape and read each field defensively.
- Forgetting `connection()` brings back the prerendering error.