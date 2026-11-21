'use client'

import { useActionState } from 'react'
import { addMenuItem } from './actions'

type Category = { id: string; name: string }

export default function AddItemForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(addMenuItem, { error: null })

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <input
          name="name"
          type="text"
          required
          placeholder="Item name, e.g. Iced Tea"
          className="rounded border p-2"
        />

        <input
          name="price"
          type="text"
          inputMode="decimal"
          required
          placeholder="Price, e.g. 65 or 120.50"
          className="w-40 rounded border p-2"
        />

        <select name="category_id" className="rounded border p-2">
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-3 py-2 text-white disabled:opacity-50"
        >
          {pending ? 'Adding...' : 'Add item'}
        </button>
      </div>

      {state.error && <p className="text-red-600">{state.error}</p>}
    </form>
  )
}