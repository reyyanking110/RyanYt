import { NextResponse, type NextRequest } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { decryptRefreshToken, isYoutubeOAuthConfigured, type EncryptedToken } from '@/lib/youtube-oauth'
export const runtime = 'nodejs'

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    const parsed = new URL(origin)
    const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim()
    const protocol = (request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '')).split(',')[0].trim()
    return Boolean(host && parsed.host === host && parsed.protocol === `${protocol}:`)
  } catch { return false }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'origin_not_allowed' }, { status: 403 })
  const supabase = await createServerSupabaseClient()
  if (!supabase) return NextResponse.json({ error: 'supabase_not_configured' }, { status: 503 })
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'authentication_required' }, { status: 401 })

  const { data: envelopes, error: envelopeError } = await supabase.rpc('get_my_youtube_token_envelope')
  if (envelopeError) return NextResponse.json({ error: 'disconnect_failed' }, { status: 503 })
  const envelope = Array.isArray(envelopes) ? envelopes[0] as EncryptedToken | undefined : undefined
  if (!envelope) return NextResponse.json({ error: 'youtube_not_connected' }, { status: 404 })

  let providerRevoked = false
  if (isYoutubeOAuthConfigured()) {
    try {
      const refreshToken = decryptRefreshToken(envelope)
      const response = await fetch('https://oauth2.googleapis.com/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token: refreshToken }),
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      })
      providerRevoked = response.ok
    } catch {
      // Local disconnection still proceeds; report that Google's revocation was not confirmed.
    }
  }

  const { error: deleteError } = await supabase.rpc('disconnect_youtube_connection')
  if (deleteError) return NextResponse.json({ error: 'disconnect_failed' }, { status: 503 })
  return NextResponse.json({ disconnected: true, providerRevoked }, { headers: { 'Cache-Control': 'no-store' } })
}
