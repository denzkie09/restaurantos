import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant, canSell, canViewReports } from '@/lib/restaurant'

type Tile = { href: string; label: string; description: string }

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

  const tiles: Tile[] = []

  if (canSell(restaurant.role)) {
    tiles.push({ href: '/pos', label: 'Point of sale', description: 'Ring up a sale' })
  }

  tiles.push({ href: '/menu', label: 'Menu', description: 'See and manage items and prices' })

  if (canSell(restaurant.role)) {
    tiles.push({ href: '/sales', label: 'Sales', description: 'Recent sales' })
  }

  if (canViewReports(restaurant.role)) {
    tiles.push({ href: '/reports', label: 'Reports', description: 'Daily totals and best sellers' })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{restaurant.name}</h2>
        <p className="text-sm text-gray-500">Signed in as {user.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {tiles.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="flex min-h-24 flex-col justify-center rounded border p-4 hover:bg-gray-50"
          >
            <span className="text-lg font-semibold">{tile.label}</span>
            <span className="text-sm text-gray-500">{tile.description}</span>
          </Link>
        ))}
      </div>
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