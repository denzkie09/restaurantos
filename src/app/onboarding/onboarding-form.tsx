'use client'

import {useActionState} from 'react'
import {createRestaurant} from './actions'

export default function OnboardingForm(){
    const[state,formAction,pending] = useActionState (createRestaurant,{error:null})
    return (
        <form action = {formAction} className = 'flex max-w-sm flex-col gap-3'>
            <input name ="name" type="text" required placeholder="Restaurant name" className= "rounded border p-2"/>
            <button type = "submit" disabled= {pending} className = "rounded bg-black p-2 text-white disabled:opacity-50">
                {pending? 'Creating...' : 'Create restaurant'}
            </button>
            {state.error && <p className = "text-red-600">{state.error}</p>}
        </form>
    )
}