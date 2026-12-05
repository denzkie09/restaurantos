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

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href="/dashboard" className="font-bold">
          RestaurantOS
        </Link>

        {restaurant && (
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/dashboard" className="underline">
              Dashboard
            </Link>
            <Link href="/menu" className="underline">
              Menu
            </Link>
            {canSell(restaurant.role) && (
              <>
                <Link href="/pos" className="underline">
                  POS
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
        )}
      </div>

      <div className="flex items-center gap-3">
        {restaurant && <span className="text-sm text-gray-500">{restaurant.name}</span>}
        <form action={logOut}>
          <button type="submit" className="rounded bg-black px-3 py-1 text-sm text-white">
            Log out
          </button>
        </form>
      </div>
    </header>
  )
}