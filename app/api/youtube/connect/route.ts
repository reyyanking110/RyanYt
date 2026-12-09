import { NextResponse, type NextRequest } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { createOAuthState, createPkceChallenge, getGoogleOAuthConfig, isYoutubeOAuthConfigured, YOUTUBE_OAUTH_TTL_SECONDS, YOUTUBE_PKCE_COOKIE, YOUTUBE_SCOPES, YOUTUBE_STATE_COOKIE } from '@/lib/youtube-oauth'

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
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return NextResponse.json({ error: 'authentication_required' }, { status: 401 })
  if (!isYoutubeOAuthConfigured()) return NextResponse.json({ error: 'youtube_oauth_not_configured' }, { status: 503 })

  try {
    const { clientId, redirectUri } = getGoogleOAuthConfig()
    const { nonce, signedCookie, verifier } = createOAuthState(user.id)
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    authUrl.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: YOUTUBE_SCOPES.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      include_granted_scopes: 'true',
      state: nonce,
      code_challenge: createPkceChallenge(verifier),
      code_challenge_method: 'S256',
    }).toString()

    const response = NextResponse.json({ authorizationUrl: authUrl.toString() }, { headers: { 'Cache-Control': 'no-store' } })
    const secure = process.env.NODE_ENV === 'production'
    response.cookies.set(YOUTUBE_STATE_COOKIE, signedCookie, { httpOnly: true, secure, sameSite: 'lax', path: '/api/youtube/callback', maxAge: YOUTUBE_OAUTH_TTL_SECONDS })
    response.cookies.set(YOUTUBE_PKCE_COOKIE, verifier, { httpOnly: true, secure, sameSite: 'lax', path: '/api/youtube/callback', maxAge: YOUTUBE_OAUTH_TTL_SECONDS })
    return response
  } catch {
    return NextResponse.json({ error: 'youtube_oauth_not_configured' }, { status: 503 })
  }
}
