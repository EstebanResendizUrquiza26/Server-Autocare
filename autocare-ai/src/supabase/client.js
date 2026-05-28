import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://iotlqjgkxkanjazipzzg.supabase.co' // ← pega tu URL aquí
const SUPABASE_KEY = 'sb_publishable_uwJZsDrm-yKsh1gTMOm8bQ_sYYfjmYt' // ← pega tu key aquí

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
        persistSession: false, // ← agrega esto
        autoRefreshToken: false,
    }
})