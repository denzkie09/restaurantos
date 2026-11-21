'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant } from '@/lib/restaurant'
import { pesosToCentavos } from '@/lib/money'

type FormState = { error: string | null }

function friendlyError(error: { code?: string; message: string }): string {
  if (error.code === '23505') return 'That name already exists.'
  if (error.code === '42501') return "You don't have permission to do that."

  console.error('menu action failed:', error.message)
  return 'Something went wrong. Please try again.'
}

export async function addCategory(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get('name') ?? '').trim()

  if (!name) return { error: 'Please enter a category name.' }

  const restaurant = await getCurrentRestaurant()
  if (!restaurant) {
    return { error: 'You need a restaurant before you can add a menu.' }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('categories')
    .insert({ restaurant_id: restaurant.id, name })

  if (error) return { error: friendlyError(error) }

  revalidatePath('/menu')
  return { error: null }
}

export async function addMenuItem(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get('name') ?? '').trim()
  const priceText = String(formData.get('price') ?? '')
  const categoryId = String(formData.get('category_id') ?? '')

  if (!name) return { error: 'Please enter an item name.' }

  const priceCentavos = pesosToCentavos(priceText)
  if (priceCentavos === null) {
    return { error: 'Enter a valid price like 65 or 120.50.' }
  }

  const restaurant = await getCurrentRestaurant()
  if (!restaurant) {
    return { error: 'You need a restaurant before you can add a menu.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('menu_items').insert({
    restaurant_id: restaurant.id,
    category_id: categoryId || null,
    name,
    price_centavos: priceCentavos,
  })

  if (error) return { error: friendlyError(error) }

  revalidatePath('/menu')
  return { error: null }
}

export async function setAvailability(formData: FormData): Promise<void> {
  const itemId = String(formData.get('item_id') ?? '')
  const available = formData.get('available') === 'true'

  if (!itemId) return

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('menu_items')
    .update({ is_available: available })
    .eq('id', itemId)
    .select('id')

  if (error) {
    console.error('menu action failed:', error.message)
    throw new Error('Could not update the item.')
  }

  if (!data || data.length === 0) {
    throw new Error("You don't have permission to change that item.")
  }

  revalidatePath('/menu')
}

export async function deleteMenuItem(formData: FormData): Promise<void> {
  const itemId = String(formData.get('item_id') ?? '')

  if (!itemId) return

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('menu_items')
    .delete()
    .eq('id', itemId)
    .select('id')

  if (error) {
    console.error('menu action failed:', error.message)
    throw new Error('Could not delete the item.')
  }

  if (!data || data.length === 0) {
    throw new Error("You don't have permission to delete that item.")
  }

  revalidatePath('/menu')
}