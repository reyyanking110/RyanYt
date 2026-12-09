import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/youtube.upload',
] as const
export const YOUTUBE_STATE_COOKIE = 'ryanyt_yt_oauth_state'
export const YOUTUBE_PKCE_COOKIE = 'ryanyt_yt_pkce'
export const YOUTUBE_OAUTH_TTL_SECONDS = 600

export type EncryptedToken = { ciphertext: string; iv: string; tag: string }
type StateClaims = { nonce: string; sub: string; exp: number }

function get32ByteSecret(name: 'YOUTUBE_TOKEN_ENCRYPTION_KEY' | 'YOUTUBE_OAUTH_STATE_SECRET') {
  const value = process.env[name]
  if (!value) throw new Error(`${name}_MISSING`)
  const decoded = Buffer.from(value, 'base64')
  if (decoded.length !== 32) throw new Error(`${name}_INVALID`)
  return decoded
}

export function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = process.env.YOUTUBE_REDIRECT_URI
  if (!clientId || !clientSecret || !redirectUri) throw new Error('YOUTUBE_OAUTH_NOT_CONFIGURED')
  let parsed: URL
  try { parsed = new URL(redirectUri) } catch { throw new Error('YOUTUBE_REDIRECT_URI_INVALID') }
  const isLocalHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  if (parsed.protocol !== 'https:' && !isLocalHttp) throw new Error('YOUTUBE_REDIRECT_URI_INVALID')
  if (!parsed.pathname.endsWith('/api/youtube/callback')) throw new Error('YOUTUBE_REDIRECT_URI_INVALID')
  return { clientId, clientSecret, redirectUri: parsed.toString() }
}

export function isYoutubeOAuthConfigured() {
  try {
    getGoogleOAuthConfig()
    get32ByteSecret('YOUTUBE_TOKEN_ENCRYPTION_KEY')
    get32ByteSecret('YOUTUBE_OAUTH_STATE_SECRET')
    return true
  } catch { return false }
}

export function createOAuthState(userId: string) {
  const nonce = randomBytes(32).toString('base64url')
  const claims: StateClaims = { nonce, sub: userId, exp: Math.floor(Date.now() / 1000) + YOUTUBE_OAUTH_TTL_SECONDS }
  const encoded = Buffer.from(JSON.stringify(claims)).toString('base64url')
  const signature = createHmac('sha256', get32ByteSecret('YOUTUBE_OAUTH_STATE_SECRET')).update(encoded).digest('base64url')
  return { nonce, signedCookie: `${encoded}.${signature}`, verifier: randomBytes(32).toString('base64url') }
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function verifyOAuthState(signedCookie: string | undefined, receivedNonce: string | null, userId: string, verifier: string | undefined) {
  if (!signedCookie || !receivedNonce || !verifier) return false
  const parts = signedCookie.split('.')
  if (parts.length !== 2) return false
  const [encoded, signature] = parts
  let expected: string
  try { expected = createHmac('sha256', get32ByteSecret('YOUTUBE_OAUTH_STATE_SECRET')).update(encoded).digest('base64url') }
  catch { return false }
  if (!safeEqual(expected, signature)) return false
  try {
    const claims = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as StateClaims
    return safeEqual(claims.nonce, receivedNonce)
      && safeEqual(claims.sub, userId)
      && Number.isInteger(claims.exp)
      && claims.exp >= Math.floor(Date.now() / 1000)
      && claims.exp <= Math.floor(Date.now() / 1000) + YOUTUBE_OAUTH_TTL_SECONDS + 30
      && /^[A-Za-z0-9_-]{40,60}$/.test(verifier)
  } catch { return false }
}

export function createPkceChallenge(verifier: string) {
  return createHash('sha256').update(verifier).digest('base64url')
}

export function encryptRefreshToken(token: string): EncryptedToken {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', get32ByteSecret('YOUTUBE_TOKEN_ENCRYPTION_KEY'), iv)
  const ciphertext = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()])
  return { ciphertext: ciphertext.toString('base64url'), iv: iv.toString('base64url'), tag: cipher.getAuthTag().toString('base64url') }
}

export function decryptRefreshToken(envelope: EncryptedToken) {
  const decipher = createDecipheriv('aes-256-gcm', get32ByteSecret('YOUTUBE_TOKEN_ENCRYPTION_KEY'), Buffer.from(envelope.iv, 'base64url'))
  decipher.setAuthTag(Buffer.from(envelope.tag, 'base64url'))
  return Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext, 'base64url')), decipher.final()]).toString('utf8')
}
