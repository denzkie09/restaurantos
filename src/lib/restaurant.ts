import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

export type Role = 'owner' | 'manager' | 'cashier' | 'kitchen'

export type Restaurant = {
  id: string
  name: string
  role: Role
}

export function canSell(role: Role): boolean {
  return role === 'owner' || role === 'manager' || role === 'cashier'
}

export function canViewReports(role: Role): boolean {
  return role === 'owner' || role === 'manager'
}

export const getCurrentRestaurant = cache(async (): Promise<Restaurant | null> => {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('memberships')
    .select('role, restaurants(id, name)')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load restaurant: ${error.message}`)
  }

  if (!data) return null

  const restaurant = Array.isArray(data.restaurants) ? data.restaurants[0] : data.restaurants

  if (!restaurant) return null

  return { id: restaurant.id, name: restaurant.name, role: data.role as Role }
})