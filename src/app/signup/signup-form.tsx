'use client'

import {useActionState} from 'react'
import {signUp} from './actions'

export default function SignUpForm () {
    const [state, formAction, pending]= useActionState(signUp, {error: null, message: null})

    return (
        <form action={formAction} className="flex max-w-sm flex-col gap-3">
        <input name="email" type="email" required placeholder="Email" className="rounded border p-2" />
        <input name="password" type="password" required minLength={8} placeholder="Password (min 8 characters)" className="rounded border p-2" />

        <button type="submit" disabled={pending} className="rounded bg-black p-2 text-white disabled:opacity-50">
            {pending ? 'Creating account...' : 'Sign Up'}
        </button>
        {state.error && <p className="text-red-600">{state.error}</p>}
        {state.message && <p className="text-green-600">{state.message}</p>}
        </form>
    )
}