import {Suspense} from 'react'
import {redirect} from 'next/navigation'
import {createClient} from '@/lib/supabase/server'
import {connection} from 'next/server'

async function DashboardContent(){
    await connection()
    
    const supabase =await createClient()
    const {data}= await supabase.auth.getClaims()
    const user = data?.claims

    if (!user){
        redirect('/login')
    }
    return <p>Signed in as {user.email}</p>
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