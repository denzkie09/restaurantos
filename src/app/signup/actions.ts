'use server'

import {createClient} from '@/lib/supabase/server'

export async function signUp (
    _prevState: {error:string | null; message: string | null},
    formData: FormData
): Promise <{error : string | null; message: string | null}> {
    const email = String(formData.get ('email')??'').trim()
    const password = String (formData.get ('password')??'')

    if (!email || !password){
        return {error: 'Email and password are required.', message: null}
    }

    const supabase = await createClient()
    const {error}= await supabase.auth.signUp({email, password})

    if (error){
        return {error: error.message, message: null}
    }
    return {error: null, message: 'Account created. You can now log in.'}
}