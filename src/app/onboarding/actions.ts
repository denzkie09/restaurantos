'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createRestaurant(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const name = String(formData.get('name') ?? '').trim()

  if (!name) {
    return { error: 'Please enter a name for your restaurant.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc('create_restaurant', { restaurant_name: name })

  if (error) {
    console.error('create_restaurant failed:', error.message)
    return { error: 'Something went wrong. Please try again.' }
  }

  // The header shows links only once a restaurant exists, so refresh the layout
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}