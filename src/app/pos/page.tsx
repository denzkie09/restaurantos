import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant, canSell } from '@/lib/restaurant'
import PosScreen from './pos-screen'

async function PosContent() {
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

  const [categoriesResult, itemsResult] = await Promise.all([
    supabase.from('categories').select('id, name').order('sort_order').order('name'),
    supabase
      .from('menu_items')
      .select('id, name, price_centavos, is_available, category_id')
      .order('name'),
  ])

  if (categoriesResult.error || itemsResult.error) {
    throw new Error('Could not load the menu.')
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{restaurant.name}</h2>
      <PosScreen
        categories={categoriesResult.data ?? []}
        items={itemsResult.data ?? []}
      />
    </div>
  )
}

export default function PosPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Point of sale</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <PosContent />
      </Suspense>
    </main>
  )
}