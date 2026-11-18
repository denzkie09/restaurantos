'use client'

import {useActionState} from 'react'
import {logIn} from './actions'

export default function LoginForm(){
    const [state, formAction, pending] = useActionState (logIn,{error:null})

    return(
        <form action={formAction} className='flex max-w-sm flex-col gap-3'>
            <input name= "email" type="email" required placeholder="Email" className=" rounded border p-2"/>
            <input name="password" type="password" required placeholder="Password" className="rounded border p-2"/>
            
            <button type ="submit" disabled={pending} className="rounded bg-black p-2 text-white disabled:opacity-50">
                {pending ? 'Logging in...' : 'Log in'}
            </button>
            {state.error && <p className="text-red-600">{state.error}</p>}
        </form>
    )
}