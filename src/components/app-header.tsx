import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  getCurrentRestaurant,
  canSell,
  canViewReports,
  type Restaurant,
} from '@/lib/restaurant'
import { logOut } from '@/app/dashboard/actions'
import NavLinks from './nav-links'

export default async function AppHeader() {
  await connection()

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  if (!user) return null

  let restaurant: Restaurant | null = null

  try {
    restaurant = await getCurrentRestaurant()
  } catch (error) {
    console.error('header could not load the restaurant:', error)
  }

  const items: { href: string; label: string }[] = []

  if (restaurant) {
    items.push({ href: '/dashboard', label: 'Dashboard' })
    items.push({ href: '/menu', label: 'Menu' })

    if (canSell(restaurant.role)) {
      items.push({ href: '/pos', label: 'POS' })
      items.push({ href: '/sales', label: 'Sales' })
    }

    if (canViewReports(restaurant.role)) {
      items.push({ href: '/reports', label: 'Reports' })
    }
  }

  return (
    <header className="flex flex-col gap-3 border-b px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <Link href="/dashboard" className="font-bold">
            RestaurantOS
          </Link>
          {restaurant && <span className="text-sm text-gray-500">{restaurant.name}</span>}
        </div>

        <form action={logOut}>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded bg-black px-4 text-sm text-white"
          >
            Log out
          </button>
        </form>
      </div>

      {items.length > 0 && <NavLinks items={items} />}
    </header>
  )
}