# RestaurantOS

A cloud-based restaurant management system for small restaurants in Cebu, Philippines. Owners and staff can build a menu, ring up sales at the counter, and see a daily sales report from any phone, tablet, or computer.

> **Status:** early development. The first working slice is live: sign-up, restaurant setup, menu, point of sale, sales list, and a daily report. An offline-first POS, a kitchen workflow, and subscriptions are planned.

## Features

- **Accounts and restaurants.** Sign up, log in, and create a restaurant. Each restaurant is a separate workspace.
- **Menu management.** Categories and items, prices in pesos, availability switch, and delete.
- **Point of sale.** Tap items into a cart, take cash, GCash, or Maya, show the change, and record the sale.
- **Sales list.** The latest sales with their lines, shown in Philippine time.
- **Daily report.** For any day: number of orders, total sales, totals by payment method, cash taken, and the five best-selling items.
- **Roles.** Owner, manager, cashier, and kitchen, each with its own access.

### Roles

| Role | Menu | POS and sales | Daily report |
|---|---|---|---|
| Owner | Read and edit | Yes | Yes |
| Manager | Read and edit | Yes | Yes |
| Cashier | Read | Yes | No |
| Kitchen | Read | No | No |

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase](https://supabase.com): Postgres, Auth, and Row-Level Security
- [Vercel](https://vercel.com) for hosting
- [OpenSpec](https://openspec.dev) for written specifications of each feature

## How it is built

The design favors rules enforced by the database over rules enforced by screens.

- **Multi-tenant by design.** Every restaurant-owned table carries a `restaurant_id`, and Row-Level Security limits every read to the signed-in user's own restaurant.
- **Controlled writes.** Orders and order lines cannot be written directly. A database function (`create_order`) records a whole sale in one step, or none of it.
- **Prices come from the database.** The browser sends item ids and quantities only. The function looks up each price, so a tampered request cannot change what a customer is charged.
- **Duplicate sales are harmless.** Each sale carries a client-generated id, so a double click or a retry after a dropped connection records one order.
- **Money is stored as whole centavos.** There is no decimal arithmetic on prices, so totals always add up exactly.
- **Order lines keep what was sold.** Each line copies the item's name and price at the time of sale, so renaming, repricing, or deleting a menu item never rewrites history.
- **Philippine days.** Reports group sales by the Asia/Manila calendar day, not by UTC.
- **Tests at the database layer.** Rules are verified in the Supabase SQL Editor by impersonating real users and roles. There is no automated test suite yet.

### Database overview

| Table | Purpose |
|---|---|
| `restaurants` | One row per restaurant (tenant) |
| `memberships` | Links users to restaurants with a role |
| `categories` | Menu categories |
| `menu_items` | Menu items with prices in centavos |
| `orders` | One row per sale |
| `order_items` | The lines of each sale |

Functions: `create_restaurant`, `create_order`, `daily_sales_report`, `is_restaurant_member`, and `has_restaurant_role`.

## Project structure

```
src/
  app/                  Pages: login, signup, onboarding, dashboard, menu, pos, sales, reports
  components/           Shared header and navigation
  lib/
    supabase/           Browser, server, and session-refresh clients
    restaurant.ts       Current restaurant and role, plus access helpers
    money.ts            Pesos to centavos conversion and display formatting
  proxy.ts              Refreshes the login session and redirects signed-out visitors
supabase/
  migrations/           SQL for the database, applied in filename order
openspec/
  specs/                What the system does today, one spec per capability
  changes/              Planned and archived changes
vercel.json             Runs server code in Singapore, next to the database
```

## Getting started

### Prerequisites

- Node.js 20.19 or newer
- A [Supabase](https://supabase.com) project (the Singapore region is closest to Cebu)

### 1. Install

```bash
git clone https://github.com/denzkie09/restaurantos.git
cd restaurantos
npm install
```

### 2. Environment variables

Create a file named `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Both values are in the Supabase dashboard under the project's connection settings. Use the **publishable** key only. Never put a secret or `service_role` key in a variable that starts with `NEXT_PUBLIC_`.

### 3. Create the database

Open the Supabase **SQL Editor** and run each file in `supabase/migrations/` **once, in filename order**:

1. `20261117000000_create_tenant_tables.sql`
2. `20261119000000_add_restaurant_access.sql`
3. `20261120000000_add_menu_tables.sql`
4. `20261120000100_fix_membership_roles.sql`
5. `20261202000000_add_order_tables.sql`
6. `20261203000000_add_daily_sales_report.sql`

Most of these create tables and policies, so running one twice fails with "already exists". If a file fails, read the error before running anything again.

### 4. Supabase Auth settings for development

In the Supabase dashboard under Authentication, turn off **Confirm email** while developing, and set the minimum password length to 8.

### 5. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and set up a restaurant.

### Other commands

```bash
npm run build     # production build
npm run lint      # lint the code
openspec validate --all   # check the specifications
```

## Deployment

The app is deployed on Vercel.

1. Import the repository in Vercel.
2. Add the two environment variables above.
3. In the Supabase dashboard under Authentication, then URL Configuration, set the **Site URL** to the Vercel address and add it to the **Redirect URLs**.

`vercel.json` pins server code to the Singapore region so requests stay close to the database.

## Development with OpenSpec

Each feature starts as a written change in `openspec/changes/` with a proposal, a spec, a design, and a task list. When the work is built and tested, the change is archived and its requirements are merged into `openspec/specs/`.

```bash
openspec validate --all
```

## Known limitations

- **Email confirmation is off** for development. It must be turned on, with a real email sender, before real customers sign up.
- **No offline mode yet.** The POS needs an internet connection. An offline-first POS is the next major phase.
- **No kitchen workflow.** Orders are recorded as completed sales. Pending and preparing states are not used yet.
- **The sales list does not show an order's status.** This will matter once the kitchen workflow exists.
- **One restaurant per user in practice.** A user who belongs to several restaurants always gets the oldest one.
- **Cashiers can read sales in the database.** Hiding the daily report from cashiers is done by the page, not by the database.
- **Receipts and tax.** This software does not issue official receipts or invoices and makes no claim of BIR compliance. Payment integrations and invoicing would need a separate compliance review.

## Roadmap

- Installable app and a design pass for phones and tablets
- Offline-first POS with a sync queue
- Order management and a kitchen view
- Recipe costing and automatic stock deduction
- Daily summary sent to the owner at closing
- Subscription billing

## Author

Built by John Denlie Pahang ([@denzkie09](https://github.com/denzkie09)).

## License

Proprietary. Copyright (c) 2026 John Denlie Pahang. All rights reserved. See [LICENSE](LICENSE) for the terms.
