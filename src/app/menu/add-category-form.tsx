'use client'

import {useActionState} from 'react'
import {addCategory} from './actions'

export default function AddCategoryForm(){
    const [state,formAction,pending]= useActionState(addCategory,{error:null})

    return (
        <form action={formAction} className="flex flex-col gap-2">
            <div className ="flex gap-2">
                <input
                    name="name"
                    type="text"
                    required
                    placeholder="New category, e.g. Drinks"
                    className="rounded border p-2"
                />

                <button
                    type ="submit"
                    disabled={pending}
                    className="rounded bg-black px-3 py-2 text-white disabled:opacity-50"
                >
                    {pending ? 'Adding...': 'Add category'}
                </button>
            </div>

            {state.error && <p className="text-red-600">{state.error}</p>}
        </form>
    )
}