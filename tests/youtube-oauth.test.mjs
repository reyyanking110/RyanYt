import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createOAuthState, createPkceChallenge, decryptRefreshToken, encryptRefreshToken, verifyOAuthState } from '../lib/youtube-oauth.ts'

process.env.YOUTUBE_TOKEN_ENCRYPTION_KEY = randomBytes(32).toString('base64')
process.env.YOUTUBE_OAUTH_STATE_SECRET = randomBytes(32).toString('base64')

test('refresh token encryption round-trips and does not store plaintext', () => {
  const token = 'refresh-token-for-unit-test-only'
  const envelope = encryptRefreshToken(token)
  assert.notEqual(envelope.ciphertext, token)
  assert.equal(decryptRefreshToken(envelope), token)
  assert.notEqual(encryptRefreshToken(token).iv, envelope.iv)
})

test('OAuth state is bound to the browser nonce and authenticated user', () => {
  const userId = 'a8eeb5d4-a4ec-4d65-9a1a-1331bb26a2cd'
  const { nonce, signedCookie, verifier } = createOAuthState(userId)
  assert.equal(verifyOAuthState(signedCookie, nonce, userId, verifier), true)
  assert.equal(verifyOAuthState(signedCookie, nonce, 'different-user', verifier), false)
  assert.equal(verifyOAuthState(signedCookie, 'different-nonce', userId, verifier), false)
  assert.equal(verifyOAuthState(`${signedCookie}x`, nonce, userId, verifier), false)
  assert.equal(createPkceChallenge(verifier).length, 43)
})
