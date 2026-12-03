import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant, canViewReports } from '@/lib/restaurant'
import { formatCentavos } from '@/lib/money'

type Method = { payment_method: string; order_count: number; total_centavos: number }
type TopItem = { name: string; quantity: number; total_centavos: number }

type Report = {
  order_count: number
  total_centavos: number
  by_method: Method[]
  top_items: TopItem[]
}

type SearchParams = Promise<{ day?: string | string[] }>

const methodLabels: Record<string, string> = {
  cash: 'Cash',
  gcash: 'GCash',
  maya: 'Maya',
}

// The en-CA format is already year-month-day, so it can be used as a date value directly
const manilaToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' })

const longDay = new Intl.DateTimeFormat('en-PH', { dateStyle: 'full', timeZone: 'UTC' })

function isValidDay(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false

  const date = new Date(`${text}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return false

  // Catches dates like 2026-02-31, which some engines roll over to March
  return date.toISOString().slice(0, 10) === text
}

function readReport(value: unknown): Report {
  const v = (value ?? {}) as Record<string, unknown>

  return {
    order_count: Number(v.order_count ?? 0),
    total_centavos: Number(v.total_centavos ?? 0),
    by_method: Array.isArray(v.by_method) ? (v.by_method as Method[]) : [],
    top_items: Array.isArray(v.top_items) ? (v.top_items as TopItem[]) : [],
  }
}

async function ReportContent({ searchParams }: { searchParams: SearchParams }) {
  await connection()

  const params = await searchParams

  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()

  if (!claims?.claims) {
    redirect('/login')
  }

  const restaurant = await getCurrentRestaurant()

  if (!restaurant) {
    redirect('/onboarding')
  }

  if (!canViewReports(restaurant.role)) {
    redirect('/dashboard')
  }

  const today = manilaToday.format(new Date())
  const requested = Array.isArray(params.day) ? params.day[0] : params.day
  const day = requested && isValidDay(requested) ? requested : today

  const { data, error } = await supabase.rpc('daily_sales_report', { p_day: day })

  if (error) {
    console.error('daily_sales_report failed:', error.message)
    throw new Error('Could not load the report.')
  }

  const report = readReport(data)
  const cash = report.by_method.find((method) => method.payment_method === 'cash')

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold">{restaurant.name}</h2>

      <form action="/reports" method="get" className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2">
          <span className="text-sm">Day</span>
          <input
            type="date"
            name="day"
            defaultValue={day}
            required
            className="rounded border p-2"
          />
        </label>
        <button type="submit" className="rounded bg-black px-3 py-2 text-white">
          Show
        </button>
        <Link href="/reports" className="text-sm underline">
          Today
        </Link>
      </form>

      <p className="text-lg">{longDay.format(new Date(`${day}T00:00:00Z`))}</p>

      {report.order_count === 0 ? (
        <p className="text-gray-500">No sales on this day.</p>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <div className="rounded border p-4">
              <div className="text-sm text-gray-500">Total sales</div>
              <div className="text-2xl font-semibold">{formatCentavos(report.total_centavos)}</div>
            </div>
            <div className="rounded border p-4">
              <div className="text-sm text-gray-500">Orders</div>
              <div className="text-2xl font-semibold">{report.order_count}</div>
            </div>
            {cash && (
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Cash taken</div>
                <div className="text-2xl font-semibold">{formatCentavos(cash.total_centavos)}</div>
              </div>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-lg font-semibold">By payment method</h3>
            <ul>
              {report.by_method.map((method) => (
                <li
                  key={method.payment_method}
                  className="flex justify-between gap-4 border-b py-2"
                >
                  <span>
                    {methodLabels[method.payment_method] ?? method.payment_method}
                    <span className="ml-2 text-sm text-gray-500">
                      {method.order_count} {method.order_count === 1 ? 'order' : 'orders'}
                    </span>
                  </span>
                  <span>{formatCentavos(method.total_centavos)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-lg font-semibold">Best sellers</h3>
            <ol className="list-decimal pl-6">
              {report.top_items.map((item) => (
                <li key={item.name} className="py-2">
                  <div className="flex justify-between gap-4">
                    <span>
                      {item.name}
                      <span className="ml-2 text-sm text-gray-500">× {item.quantity}</span>
                    </span>
                    <span>{formatCentavos(item.total_centavos)}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  )
}

export default function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Daily report</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <ReportContent searchParams={searchParams} />
      </Suspense>
    </main>
  )
}