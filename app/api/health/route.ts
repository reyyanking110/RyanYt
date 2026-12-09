import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  let videoService: 'unconfigured' | 'healthy' | 'unavailable' = 'unconfigured'
  const baseUrl = process.env.VIDEO_API_URL

  // VIDEO_API_URL is injected by the app -> backend Vercel service binding at runtime.
  // Do not move this lookup to middleware or evaluate it during the build.
  if (baseUrl) {
    try {
      const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
      const response = await fetch(new URL('health', base), {
        cache: 'no-store',
        signal: AbortSignal.timeout(2500),
      })
      videoService = response.ok ? 'healthy' : 'unavailable'
    } catch {
      videoService = 'unavailable'
    }
  }

  return NextResponse.json({
    service: 'RyanYt web',
    status: 'ok',
    integrations: {
      supabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      videoService,
    },
  }, { headers: { 'Cache-Control': 'no-store' } })
}
