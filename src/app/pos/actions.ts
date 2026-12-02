'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { pesosToCentavos } from '@/lib/money'

type CartItem = { menuItemId: string; quantity: number }

type SaleInput = {
  clientId: string
  paymentMethod: string
  amountPaid: string
  items: CartItem[]
}

type SaleResult =
  | { ok: true; total: number; paid: number }
  | { ok: false; message: string }

const generalMessage = 'Something went wrong. Please try again.'

const messages: Record<string, string> = {
  not_signed_in: 'Please log in again.',
  no_restaurant: 'You need a restaurant before you can record sales.',
  not_allowed: "Your role can't record sales.",
  bad_payment_method: 'Choose cash, GCash, or Maya.',
  empty_cart: 'The cart is empty.',
  bad_quantity: 'Each quantity must be between 1 and 99.',
  repeated_item: 'An item appears more than once. Reload the page and try again.',
  unknown_item: 'An item is no longer on the menu. Reload the page to see the latest menu.',
  item_unavailable: 'An item is no longer available. Remove it and try again.',
  total_too_large: 'The total is too large.',
  not_enough_paid: 'The amount paid is less than the total. Check the amount and try again.',
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function completeSale(input: SaleInput): Promise<SaleResult> {
  const items = Array.isArray(input?.items) ? input.items : []

  if (!uuidPattern.test(String(input?.clientId ?? ''))) {
    return { ok: false, message: generalMessage }
  }

  if (!['cash', 'gcash', 'maya'].includes(input.paymentMethod)) {
    return { ok: false, message: messages.bad_payment_method }
  }

  if (items.length === 0) {
    return { ok: false, message: messages.empty_cart }
  }

  for (const item of items) {
    const validQuantity =
      Number.isInteger(item?.quantity) && item.quantity >= 1 && item.quantity <= 99

    if (!uuidPattern.test(String(item?.menuItemId ?? '')) || !validQuantity) {
      return { ok: false, message: messages.bad_quantity }
    }
  }

  const paidCentavos = pesosToCentavos(String(input.amountPaid ?? ''))

  if (paidCentavos === null) {
    return { ok: false, message: 'Enter a valid amount, like 100 or 250.50.' }
  }

  const supabase = await createClient()

  const { data: orderId, error } = await supabase.rpc('create_order', {
    p_client_id: input.clientId,
    p_payment_method: input.paymentMethod,
    p_amount_paid_centavos: paidCentavos,
    p_items: items.map((item) => ({
      menu_item_id: item.menuItemId,
      quantity: item.quantity,
    })),
  })

  if (error) {
    const code = error.message.split(':')[0]

    if (messages[code]) {
      return { ok: false, message: messages[code] }
    }

    console.error('create_order failed:', error.message)
    return { ok: false, message: generalMessage }
  }

  const { data: order, error: readError } = await supabase
    .from('orders')
    .select('total_centavos, amount_paid_centavos')
    .eq('id', orderId)
    .single()

  if (readError || !order) {
    console.error('reading the new order failed:', readError?.message)
    return {
      ok: false,
      message: 'The sale was saved, but its details could not be loaded. Press Complete sale again to see them.',
    }
  }

  revalidatePath('/sales')

  return { ok: true, total: order.total_centavos, paid: order.amount_paid_centavos }
}