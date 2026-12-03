## Context
The `create_order` function and the order tables exist and are tested. The app has a menu page, a lookup helper that returns the user's role, and money helpers. No screen records a sale. This is the first screen with real client-side state, because a cart changes with every tap and can't round-trip to the server each time.

## Goals / Non-Goals

**Goals**
- A fast cart screen for owners, managers, and cashiers
- Record a sale through `create_order`, exactly once, even on a double click or a retry
- Show the real total recorded by the database
- A simple sales list for checking the till

**Non-Goals**
- No discounts, receipts, order numbers, voids, split payments, search, or paging
- No offline mode, and the cart is lost on reload (the offline phase will persist it)
- No kitchen screens

## Decisions

### The page is a server page with one client component
`/pos` checks access and loads the menu on the server, then passes plain data (categories and items) to a client component that owns the cart.
- The server decides who may see the page. The client component only deals with taps and typing.

### Access rule lives in one helper
`src/lib/restaurant.ts` gets `canSell(role)`, true for `owner`, `manager`, and `cashier`.
- The POS page, the sales page, and the dashboard all need the same rule. One function keeps them in agreement, and a role added later changes one place.

### Cart state: a list of lines in useState
Each line holds `menuItemId`, `name`, `priceCentavos`, and `quantity`. The total is computed on each render with integer arithmetic.
- The price in the cart is for display only. It is never sent to the server.
- Adding an item already in the cart raises its quantity, capped at 99. Lowering a quantity to 0 removes the line.

### Payment inputs
A payment method (`cash`, `gcash`, `maya`) and an amount paid typed in pesos. The change is `paid - total` in centavos, shown only when the amount parses and covers the total.
- The amount is parsed with `pesosToCentavos`, so the screen accepts exactly what the server accepts. The server parses it again, because the browser can't be trusted.
- An "Exact amount" button copies the total into the field, because most GCash and Maya payments are exact.

### The client id is created lazily and reset on change
The id is held in a ref and created with `crypto.randomUUID()` only when a sale is submitted. It is cleared when the cart changes and after a successful sale.
- Creating it while the component renders would give the server render and the browser different values, and Next.js 16 rejects random values in the prerender, which is the same error as `connection()` fixes elsewhere. A ref filled at submit time avoids both problems.
- Keeping the id while the cart is unchanged means a retry after a dropped connection sends the same id, so the database returns the order it already saved instead of creating a second one.
- Clearing it when the cart changes matters because the function ignores a different cart sent with an old id.
- A changed payment method or amount does not clear the id. After a failed attempt that really saved the order, a retry returns that order. The confirmation then shows what the database recorded, which is the truth.
- `crypto.randomUUID()` only works on HTTPS pages and on `localhost`. Testing on a tablet over a plain `http://` address on the local network fails. The deployed site uses HTTPS.

### A Server Action called from the client
`completeSale` takes `{ clientId, paymentMethod, amountPaid, items }` and returns either `{ ok: true, total, paid }` or `{ ok: false, message }`.
- It is called from an event handler inside `useTransition`, which gives a pending flag for disabling the button.
- It validates the shapes again on the server: an items array, integer quantities from 1 to 99, a known payment method, and an amount that `pesosToCentavos` accepts.
- It sends only ids, quantities, the method, the amount in centavos, and the client id to `create_order`. There is no price, restaurant id, or user id in the call.

### The real total comes back from the database
After `create_order` returns the order id, the action reads that order's `total_centavos` and `amount_paid_centavos`, and returns them.
- The confirmation shows those numbers, not the running estimate. If a price changed while the cart was open, the cashier sees what was really charged.
- The change on the confirmation is `paid - total` from the recorded numbers.

### Errors become messages by code
`create_order` raises errors whose text starts with a short code, like `item_unavailable:`. The action reads the part before the first colon and looks it up in a table of friendly sentences.
- Unknown codes, and any other database failure, are logged on the server with `console.error` and shown as a general message.
- A refusal keeps the cart as it is, so the cashier can fix the problem and try again. Only a successful sale clears it.

### The sales page joins orders and lines
`/sales` reads the latest 50 orders with their lines in one request: `orders` with `order_items(...)` embedded, newest first.
- The read policies limit both tables to the user's own restaurant, so there is no restaurant filter in the code.
- Times are shown with `Intl.DateTimeFormat` using the `Asia/Manila` zone, so the owner sees local time wherever the server runs.
- The page repeats the signed-in, restaurant, and role checks, and begins with `await connection()` inside a `Suspense` child.
- The sales page must be refreshed after a sale, so the action calls `revalidatePath('/sales')`.

### Layout for a counter
Menu on the left and the cart on the right from tablet width, stacked on a phone. Item buttons are large, because they are tapped quickly, often with one hand.

### Tests that need setup
- **Price changed while open:** edit a price in the SQL Editor after loading the POS, then complete the sale.
- **Item removed while open:** delete or disable an item in the SQL Editor, then complete the sale.
- **Kitchen submits directly:** temporarily remove the role redirect from the page, log in as kitchen staff, and submit a sale.
- **Double click:** temporarily add a delay to the action, as before, and click twice.
- Each temporary change is reversed immediately afterward.

## Risks
- The running total can differ from the recorded one when prices change mid-sale. The confirmation shows the recorded one, and a refusal for not enough paid keeps the cart.
- The cart lives only in memory, so a reload or a closed tab loses it.
- Embedding order lines relies on the foreign key from `order_items` to `orders`. The foreign key is a pair of columns, and if the embed fails the sales page needs a separate query for lines.
- A client id reused for a different cart would silently lose a sale. The rule of clearing the id on every cart change is what prevents it, and it is tested.
- Menu pages and the POS read the menu separately, so two screens can briefly disagree. The database settles any disagreement at checkout.
- Kitchen staff can read sales in the database but not through these screens. The restriction is a product choice, not a security rule.