
'use client'

import { useRef, useState, useTransition } from 'react'
import { completeSale } from './actions'
import { formatCentavos, pesosToCentavos } from '@/lib/money'

type Category = { id: string; name: string }

type Item = {
  id: string
  name: string
  price_centavos: number
  is_available: boolean
  category_id: string | null
}

type CartLine = {
  menuItemId: string
  name: string
  priceCentavos: number
  quantity: number
}

type PaymentMethod = 'cash' | 'gcash' | 'maya'

const methodLabels: Record<PaymentMethod, string> = {
  cash: 'Cash',
  gcash: 'GCash',
  maya: 'Maya',
}

// Turns whole centavos into text like "250.50", without any decimal arithmetic
function centavosToPesosText(centavos: number): string {
  const pesos = Math.floor(centavos / 100)
  const rest = String(centavos % 100).padStart(2, '0')
  return `${pesos}.${rest}`
}

export default function PosScreen({
  categories,
  items,
}: {
  categories: Category[]
  items: Item[]
}) {
  const [cart, setCart] = useState<CartLine[]>([])
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [amountPaid, setAmountPaid] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<{ total: number; paid: number } | null>(null)
  const [pending, startTransition] = useTransition()
  const clientIdRef = useRef<string | null>(null)

  const total = cart.reduce((sum, line) => sum + line.priceCentavos * line.quantity, 0)
  const paidCentavos = pesosToCentavos(amountPaid)
  const change = paidCentavos !== null && paidCentavos >= total ? paidCentavos - total : null
  const canComplete =
    cart.length > 0 && paidCentavos !== null && paidCentavos >= total && !pending

  // Every change to the cart starts a new sale, so the next submission gets a new client id
  function cartChanged() {
    clientIdRef.current = null
    setConfirmation(null)
    setError(null)
  }

  function addItem(item: Item) {
    if (!item.is_available) return
    cartChanged()
    setCart((previous) => {
      const existing = previous.find((line) => line.menuItemId === item.id)

      if (existing) {
        return previous.map((line) =>
          line.menuItemId === item.id
            ? { ...line, quantity: Math.min(99, line.quantity + 1) }
            : line
        )
      }

      return [
        ...previous,
        { menuItemId: item.id, name: item.name, priceCentavos: item.price_centavos, quantity: 1 },
      ]
    })
  }

  function setQuantity(menuItemId: string, quantity: number) {
    cartChanged()
    setCart((previous) =>
      quantity <= 0
        ? previous.filter((line) => line.menuItemId !== menuItemId)
        : previous.map((line) =>
            line.menuItemId === menuItemId
              ? { ...line, quantity: Math.min(99, quantity) }
              : line
          )
    )
  }

  function clearCart() {
    cartChanged()
    setCart([])
  }

  function onComplete() {
    if (!canComplete) return

    // Created here, at submit time, and kept for retries of the same cart
    if (!clientIdRef.current) {
      clientIdRef.current = crypto.randomUUID()
    }

    const clientId = clientIdRef.current
    const lines = cart.map((line) => ({ menuItemId: line.menuItemId, quantity: line.quantity }))

    startTransition(async () => {
      const result = await completeSale({
        clientId,
        paymentMethod: method,
        amountPaid,
        items: lines,
      })

      if (result.ok) {
        setConfirmation({ total: result.total, paid: result.paid })
        setCart([])
        setAmountPaid('')
        setError(null)
        clientIdRef.current = null
      } else {
        setError(result.message)
      }
    })
  }

  const uncategorized = items.filter((item) => !item.category_id)

  function ItemButton({ item }: { item: Item }) {
    const unavailable = !item.is_available

    return (
      <button
        type="button"
        onClick={() => addItem(item)}
        disabled={unavailable || pending}
        className="flex flex-col items-start gap-1 rounded border p-3 text-left disabled:opacity-40"
      >
        <span className="font-medium">{item.name}</span>
        <span className="text-sm">
          {unavailable ? 'Unavailable' : formatCentavos(item.price_centavos)}
        </span>
      </button>
    )
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="flex flex-col gap-6 md:col-span-2">
        {items.length === 0 && (
          <p className="text-gray-500">The menu is empty. Add items on the Menu page first.</p>
        )}

        {categories.map((category) => {
          const categoryItems = items.filter((item) => item.category_id === category.id)
          if (categoryItems.length === 0) return null

          return (
            <section key={category.id}>
              <h3 className="mb-2 text-lg font-semibold">{category.name}</h3>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
                {categoryItems.map((item) => (
                  <ItemButton key={item.id} item={item} />
                ))}
              </div>
            </section>
          )
        })}

        {uncategorized.length > 0 && (
          <section>
            <h3 className="mb-2 text-lg font-semibold">Uncategorized</h3>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
              {uncategorized.map((item) => (
                <ItemButton key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="flex flex-col gap-4 rounded border p-4">
        <h3 className="text-lg font-semibold">Cart</h3>

        {cart.length === 0 ? (
          <p className="text-gray-500">No items yet. Tap an item to add it.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {cart.map((line) => (
              <li key={line.menuItemId} className="flex items-center justify-between gap-2">
                <div>
                  <div>{line.name}</div>
                  <div className="text-sm text-gray-500">
                    {formatCentavos(line.priceCentavos)} each
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Decrease ${line.name}`}
                    disabled={pending}
                    onClick={() => setQuantity(line.menuItemId, line.quantity - 1)}
                    className="rounded border px-2 disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{line.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${line.name}`}
                    disabled={pending || line.quantity >= 99}
                    onClick={() => setQuantity(line.menuItemId, line.quantity + 1)}
                    className="rounded border px-2 disabled:opacity-40"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${line.name}`}
                    disabled={pending}
                    onClick={() => setQuantity(line.menuItemId, 0)}
                    className="ml-1 text-sm text-red-600 underline disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-between border-t pt-2 text-lg font-semibold">
          <span>Total</span>
          <span>{formatCentavos(total)}</span>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-sm">Payment method</span>
          <select
            value={method}
            onChange={(event) => setMethod(event.target.value as PaymentMethod)}
            className="rounded border p-2"
          >
            {(Object.keys(methodLabels) as PaymentMethod[]).map((key) => (
              <option key={key} value={key}>
                {methodLabels[key]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm">Amount paid</span>
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={amountPaid}
              onChange={(event) => setAmountPaid(event.target.value)}
              placeholder="e.g. 100 or 250.50"
              className="w-full rounded border p-2"
            />
            <button
              type="button"
              disabled={cart.length === 0 || pending}
              onClick={() => setAmountPaid(centavosToPesosText(total))}
              className="whitespace-nowrap rounded border px-3 disabled:opacity-40"
            >
              Exact
            </button>
          </div>
        </label>

        {amountPaid.trim() !== '' && paidCentavos === null && (
          <p className="text-red-600">Enter a valid amount, like 100 or 250.50.</p>
        )}

        {paidCentavos !== null && cart.length > 0 && paidCentavos < total && (
          <p className="text-red-600">The amount paid is less than the total.</p>
        )}

        {change !== null && cart.length > 0 && (
          <div className="flex justify-between">
            <span>Change</span>
            <span>{formatCentavos(change)}</span>
          </div>
        )}

        {error && <p className="text-red-600">{error}</p>}

        {confirmation && (
          <div className="rounded border border-green-600 p-3 text-green-700">
            <p className="font-semibold">Sale recorded.</p>
            <p>
              Total {formatCentavos(confirmation.total)}, paid {formatCentavos(confirmation.paid)},
              change {formatCentavos(confirmation.paid - confirmation.total)}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onComplete}
          disabled={!canComplete}
          className="rounded bg-black p-3 text-white disabled:opacity-40"
        >
          {pending ? 'Completing...' : 'Complete sale'}
        </button>

        <button
          type="button"
          onClick={clearCart}
          disabled={cart.length === 0 || pending}
          className="text-sm underline disabled:opacity-40"
        >
          Clear cart
        </button>
      </aside>
    </div>
  )
}