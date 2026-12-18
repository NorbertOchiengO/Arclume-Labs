import { createClient } from '@supabase/supabase-js'

// Public values only: the project URL and the publishable (anon) key are designed to be in the browser.
// Access is enforced by row-level security in the database, never by hiding this key.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = Boolean(url && key)
export const supabase = supabaseConfigured ? createClient(url, key) : null
