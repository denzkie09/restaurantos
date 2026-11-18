import {createClient} from '@/lib/supabase/server'
import {Suspense} from 'react'
import {connection} from 'next/server'

async function ConnectionStatus() {
    await connection()
    let ok =false
    let message =''
    try{
        const supabase = await createClient()
        const {error} = await supabase
        .from('connection_check')
        .select('*')
        .limit(1)

    if (!error || error.code === 'PGRST205' || error.code === '42P01'){
            ok = true
        } else {
            message = error.message
        }
    } catch (e) {
        message = e instanceof Error ? e.message : 'Unknown error'
    }

    return (
        <p className={ok ? 'text-green-600' : 'text-red-600'}>
            {ok ? 'Connected to Supabase.' : `Connection failed: ${message}`}
        </p>
        
    )
    
}

export default function DbCheckPage(){
    return (
        <main className="p-8">
            <h1 className="text-2xl font-bold">Database connection check</h1>

            <Suspense fallback={<p>Checking connection...</p>}>
                <ConnectionStatus />
            </Suspense>
        </main>
    )
}