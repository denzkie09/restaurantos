import {createClient} from '@/lib/supabase/server'

export type Restaurant ={
    id:string
    name:string
}

export async function getCurrentRestaurant(): Promise<Restaurant |null>{
    const supabase =await createClient()
    const {data,error} =await supabase
        .from ('restaurants')
        .select('id,name')
        .order ('created_at',{ascending:true})
        .limit (1)
        .maybeSingle()
    
    if (error) {
        throw new Error ('Could not load restaurant: ${error.message}')
    }
    return data
}