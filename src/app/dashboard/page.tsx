import {Suspense} from 'react'
import {redirect} from 'next/navigation'
import {createClient} from '@/lib/supabase/server'
import {connection} from 'next/server'
import {logOut} from './actions'
import {getCurrentRestaurant} from '@/lib/restaurant'

async function DashboardContent(){
    await connection()
    
    const supabase =await createClient()
    const {data}= await supabase.auth.getClaims()
    const user = data?.claims

    if (!user){
        redirect('/login')
    }
    const restaurant =await getCurrentRestaurant()

    if (!restaurant){
      redirect('/onboarding')
    }
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-x1 font-semibold">{restaurant.name}</h2>
        <p>Signed in as {user.email}</p>
        <form action={logOut}>
          <button type="submit" className ="rounded bg-black p-2 text-white">
            Log out
          </button>
        </form>
      </div>
    )
}

export default function DashboardPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <DashboardContent />
      </Suspense>
    </main>
  )
}