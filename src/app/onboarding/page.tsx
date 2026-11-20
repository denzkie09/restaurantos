import {Suspense} from 'react'
import {redirect} from 'next/navigation'
import {connection} from 'next/server'
import {createClient} from '@/lib/supabase/server'
import {getCurrentRestaurant} from '@/lib/restaurant'
import OnboardingForm from './onboarding-form'

async function OnboardingGate(){
    await connection()

    const supabase =await createClient()
    const {data} = await supabase.auth.getClaims()

    if (!data?.claims){
        redirect('/login')
    }

    const restaurant =await getCurrentRestaurant()

    if (restaurant){
        redirect ('/dashboard')
    }
    return <OnboardingForm/>
}

export default function OnboardingPage (){
    return(
        <main className="p-8">
            <h1 className="mb-4 text-2x1 font-bold">Set up your Restaurant</h1>
            <Suspense fallback={<p>Loading...</p>}>
                <OnboardingGate/>
            </Suspense>
        </main>
    )
}