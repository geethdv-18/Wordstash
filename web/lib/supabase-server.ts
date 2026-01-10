import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function createServerSupabaseClient() {
    const cookieStore = await cookies()

    return createClient(supabaseUrl, supabaseAnonKey, {
        global: {
            headers: {
                cookie: cookieStore.getAll().map(c => `${c.name}=${c.value}`).join('; ')
            }
        }
    })
}
