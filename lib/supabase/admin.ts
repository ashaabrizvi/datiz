import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Server only client that bypasses RLS. Use it only in API routes that
// validate their own input (waitlist, events). Never import it in a client component.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
