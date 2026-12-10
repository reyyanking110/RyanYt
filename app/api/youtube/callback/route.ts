import { NextResponse, type NextRequest } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { encryptRefreshToken, getGoogleOAuthConfig, isYoutubeOAuthConfigured, verifyOAuthState, YOUTUBE_PKCE_COOKIE, YOUTUBE_SCOPES, YOUTUBE_STATE_COOKIE } from '@/lib/youtube-oauth'

export const runtime = 'nodejs'

function finish(request: NextRequest, result: 'connected' | 'authentication_required' | 'oauth_failed' | 'access_denied' | 'youtube_not_configured') {
  const target = new URL(result === 'authentication_required' ? '/login' : '/channels', request.url)
  target.searchParams.set(result === 'connected' ? 'youtube' : 'youtube_error', result === 'connected' ? result : result)
  const response = NextResponse.redirect(target)
  const secure = process.env.NODE_ENV === 'production'
  response.cookies.set(YOUTUBE_STATE_COOKIE, '', { httpOnly: true, secure, sameSite: 'lax', path: '/api/youtube/callback', maxAge: 0 })
  response.cookies.set(YOUTUBE_PKCE_COOKIE, '', { httpOnly: true, secure, sameSite: 'lax', path: '/api/youtube/callback', maxAge: 0 })
  return response
}

type GoogleTokenResponse = { access_token?: string; refresh_token?: string; scope?: string; error?: string; expires_in?: number; token_type?: string }
type GoogleChannelsResponse = { items?: Array<{ id?: string; snippet?: { title?: string; thumbnails?: { default?: { url?: string } } } }> }

export async function GET(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  if (!supabase) return finish(request, 'youtube_not_configured')
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return finish(request, 'authentication_required')

  const code = request.nextUrl.searchParams.get('code')
  const state = request.nextUrl.searchParams.get('state')
  const stateCookie = request.cookies.get(YOUTUBE_STATE_COOKIE)?.value
  const verifier = request.cookies.get(YOUTUBE_PKCE_COOKIE)?.value
  if (!verifyOAuthState(stateCookie, state, user.id, verifier)) return finish(request, 'oauth_failed')
  if (request.nextUrl.searchParams.has('error')) return finish(request, 'access_denied')
  if (!code || !isYoutubeOAuthConfigured()) return finish(request, 'youtube_not_configured')

  try {
    const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig()
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, code, grant_type: 'authorization_code', redirect_uri: redirectUri, code_verifier: verifier! }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!tokenResponse.ok) return finish(request, 'oauth_failed')
    const tokens = await tokenResponse.json() as GoogleTokenResponse
    if (!tokens.access_token || !tokens.refresh_token) return finish(request, 'youtube_not_configured')
    const grantedScopes = (tokens.scope || '').split(/\s+/).filter(Boolean)
    if (!YOUTUBE_SCOPES.every(scope => grantedScopes.includes(scope))) return finish(request, 'access_denied')

    const channelsUrl = new URL('https://www.googleapis.com/youtube/v3/channels')
    channelsUrl.search = new URLSearchParams({ part: 'snippet', mine: 'true', maxResults: '50' }).toString()
    const channelsResponse = await fetch(channelsUrl, {
      headers: { Authorization: `Bearer ${tokens.access_token}`, Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!channelsResponse.ok) return finish(request, 'oauth_failed')
    const payload = await channelsResponse.json() as GoogleChannelsResponse
    const channels = (payload.items || []).filter(item => item.id && item.snippet?.title).map(item => ({
      id: item.id!,
      title: item.snippet!.title!,
      thumbnail_url: item.snippet?.thumbnails?.default?.url || null,
    }))
    if (!channels.length) return finish(request, 'oauth_failed')

    const token = encryptRefreshToken(tokens.refresh_token)
    const { error } = await supabase.rpc('save_youtube_connection', {
      p_channels: channels,
      p_refresh_token_ciphertext: token.ciphertext,
      p_refresh_token_iv: token.iv,
      p_refresh_token_tag: token.tag,
      p_scopes: grantedScopes,
    })
    if (error) return finish(request, 'oauth_failed')
    return finish(request, 'connected')
  } catch {
    // Never log or return provider response bodies: they can contain authorization material.
    return finish(request, 'oauth_failed')
  }
}
