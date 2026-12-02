import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentRestaurant } from '@/lib/restaurant'
import { formatCentavos } from '@/lib/money'
import AddCategoryForm from './add-category-form'
import AddItemForm from './add-item-form'
import { setAvailability, deleteMenuItem } from './actions'

type Item = {
  id: string
  name: string
  price_centavos: number
  is_available: boolean
  category_id: string | null
}

function ItemRow({ item, canEdit }: { item: Item; canEdit: boolean }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b py-2">
      <div className={item.is_available ? '' : 'text-gray-400'}>
        <span className={item.is_available ? '' : 'line-through'}>{item.name}</span>
        {!item.is_available && <span className="ml-2 text-sm">Unavailable</span>}
      </div>

      <div className="flex items-center gap-3">
        <span>{formatCentavos(item.price_centavos)}</span>

        {canEdit && (
          <>
            <form action={setAvailability}>
              <input type="hidden" name="item_id" value={item.id} />
              <input
                type="hidden"
                name="available"
                value={String(!item.is_available)}
              />
              <button type="submit" className="text-sm underline">
                {item.is_available ? 'Mark unavailable' : 'Mark available'}
              </button>
            </form>

            <form action={deleteMenuItem}>
              <input type="hidden" name="item_id" value={item.id} />
              <button type="submit" className="text-sm text-red-600 underline">
                Delete
              </button>
            </form>
          </>
        )}
      </div>
    </li>
  )
}

async function MenuContent() {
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

  const canEdit = restaurant.role === 'owner' || restaurant.role === 'manager'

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

  const categories = categoriesResult.data ?? []
  const items: Item[] = itemsResult.data ?? []
  const uncategorized = items.filter((item) => !item.category_id)

  return (
    <div className="flex flex-col gap-8">
      <h2 className="text-xl font-semibold">{restaurant.name}</h2>

      {canEdit && (
        <section className="flex flex-col gap-4">
          <AddCategoryForm />
          <AddItemForm categories={categories} />
        </section>
      )}

      {categories.length === 0 && items.length === 0 && (
        <p className="text-gray-500">
          The menu is empty{canEdit ? '. Add a category or an item above.' : '.'}
        </p>
      )}

      {categories.map((category) => {
        const categoryItems = items.filter((item) => item.category_id === category.id)

        return (
          <section key={category.id}>
            <h3 className="mb-2 text-lg font-semibold">{category.name}</h3>
            {categoryItems.length === 0 ? (
              <p className="text-gray-500">No items yet.</p>
            ) : (
              <ul>
                {categoryItems.map((item) => (
                  <ItemRow key={item.id} item={item} canEdit={canEdit} />
                ))}
              </ul>
            )}
          </section>
        )
      })}

      {uncategorized.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-semibold">Uncategorized</h3>
          <ul>
            {uncategorized.map((item) => (
              <ItemRow key={item.id} item={item} canEdit={canEdit} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default function MenuPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Menu</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <MenuContent />
      </Suspense>
    </main>
  )
}