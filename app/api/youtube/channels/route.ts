import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { isYoutubeOAuthConfigured } from '@/lib/youtube-oauth'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createServerSupabaseClient()
  if (!supabase) return NextResponse.json({ error: 'supabase_not_configured' }, { status: 503 })
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'authentication_required' }, { status: 401 })
  const { data, error } = await supabase.rpc('list_youtube_connections')
  if (error) return NextResponse.json({ error: 'connection_status_unavailable' }, { status: 503 })
  return NextResponse.json({ configured: isYoutubeOAuthConfigured(), channels: data || [] }, { headers: { 'Cache-Control': 'no-store' } })
}
