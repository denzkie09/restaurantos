import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant, canSell, canViewReports } from '@/lib/restaurant'
import { logOut } from './actions'

async function DashboardContent() {
  await connection()

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  if (!user) {
    redirect('/login')
  }

  const restaurant = await getCurrentRestaurant()

  if (!restaurant) {
    redirect('/onboarding')
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{restaurant.name}</h2>
      <p>Signed in as {user.email}</p>

      <nav className="flex flex-wrap gap-4">
        <Link href="/menu" className="underline">
          Menu
        </Link>
        {canSell(restaurant.role) && (
          <>
            <Link href="/pos" className="underline">
              Point of sale
            </Link>
            <Link href="/sales" className="underline">
              Sales
            </Link>
          </>
        )}
        {canViewReports(restaurant.role) && (
          <Link href="/reports" className="underline">
            Reports
          </Link>
        )}
      </nav>

      <form action={logOut}>
        <button type="submit" className="rounded bg-black p-2 text-white">
          Log out
        </button>
      </form>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <DashboardContent />
      </Suspense>
    </main>
  )
}