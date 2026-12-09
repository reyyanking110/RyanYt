import { createBrowserClient } from '@supabase/ssr'
export function createClient() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase is not configured. Add the project URL and anon key to your environment.')
  return createBrowserClient(url,key)
}
