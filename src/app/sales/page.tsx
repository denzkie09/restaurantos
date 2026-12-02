import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant, canSell } from '@/lib/restaurant'
import { formatCentavos } from '@/lib/money'

type SaleLine = {
  name_snapshot: string
  unit_price_centavos: number
  quantity: number
}

type Sale = {
  id: string
  created_at: string
  payment_method: string
  total_centavos: number
  amount_paid_centavos: number
  order_items: SaleLine[]
}

const methodLabels: Record<string, string> = {
  cash: 'Cash',
  gcash: 'GCash',
  maya: 'Maya',
}

const timeFormat = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Manila',
})

async function SalesContent() {
  await connection()

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()

  if (!data?.claims) {
    redirect('/login')
  }

  const restaurant = await getCurrentRestaurant()

  if (!restaurant) {
    redirect('/onboarding')
  }

  if (!canSell(restaurant.role)) {
    redirect('/dashboard')
  }

  const { data: orders, error } = await supabase
    .from('orders')
    .select(
      'id, created_at, payment_method, total_centavos, amount_paid_centavos, order_items(name_snapshot, unit_price_centavos, quantity)'
    )
    .order('created_at', { ascending: false })
    .order('name_snapshot', { referencedTable: 'order_items' })
    .limit(50)

  if (error) {
    console.error('loading sales failed:', error.message)
    throw new Error('Could not load the sales.')
  }

  const sales = (orders ?? []) as Sale[]

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{restaurant.name}</h2>

      {sales.length === 0 ? (
        <p className="text-gray-500">No sales yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {sales.map((sale) => (
            <li key={sale.id} className="rounded border p-4">
              <div className="flex justify-between gap-4">
                <span>{timeFormat.format(new Date(sale.created_at))}</span>
                <span className="font-semibold">{formatCentavos(sale.total_centavos)}</span>
              </div>

              <div className="text-sm text-gray-500">
                {methodLabels[sale.payment_method] ?? sale.payment_method}, paid{' '}
                {formatCentavos(sale.amount_paid_centavos)}, change{' '}
                {formatCentavos(sale.amount_paid_centavos - sale.total_centavos)}
              </div>

              <ul className="mt-2">
                {sale.order_items.map((line, index) => (
                  <li key={index} className="flex justify-between gap-4 text-sm">
                    <span>
                      {line.quantity} × {line.name_snapshot}
                    </span>
                    <span>{formatCentavos(line.unit_price_centavos * line.quantity)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function SalesPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Sales</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SalesContent />
      </Suspense>
    </main>
  )
}