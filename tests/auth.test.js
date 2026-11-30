import assert from 'node:assert/strict'
import test from 'node:test'
import { completeAuthReturn, getAuthScreen, getPublicAuthConfig } from '../src/lib/auth.js'

test('only account routes select the account screen', () => {
  assert.equal(getAuthScreen('/login/'), 'login')
  assert.equal(getAuthScreen('/register'), 'register')
  assert.equal(getAuthScreen('/forgot-password'), 'recovery')
  assert.equal(getAuthScreen('/reset-password'), 'reset')
  assert.equal(getAuthScreen('/auth/callback'), 'callback')
  assert.equal(getAuthScreen('/'), null)
  assert.equal(getAuthScreen('/login/other'), null)
})

test('auth configuration requires a public Supabase key and a safe platform URL', () => {
  const env = {
    VITE_SUPABASE_URL: 'https://test.supabase.co',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
    VITE_LEARNING_PLATFORM_URL: 'https://learn.edubright.example/courses',
  }
  assert.deepEqual(getPublicAuthConfig(env), {
    supabaseUrl: 'https://test.supabase.co',
    publishableKey: 'sb_publishable_example',
    platformUrl: 'https://learn.edubright.example/courses',
  })
  assert.equal(getPublicAuthConfig({ ...env, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_example' }).publishableKey, null)
  for (const invalidUrl of ['javascript:alert(1)', '//untrusted.example', 'http://remote.example', 'https://user:pass@remote.example']) {
    assert.equal(getPublicAuthConfig({ ...env, VITE_LEARNING_PLATFORM_URL: invalidUrl }).platformUrl, null)
  }
  assert.equal(getPublicAuthConfig({ ...env, VITE_LEARNING_PLATFORM_URL: 'http://localhost:3000/' }).platformUrl, 'http://localhost:3000/')
})

test('callback exchanges only the PKCE code and ignores redirect parameters supplied in the URL', async () => {
  const flowId = '1234567890abcdef1234567890abcdef'
  const auth = {
    async exchangeCodeForSession(code, options) {
      assert.equal(code, 'test-code')
      assert.deepEqual(options, { flowId })
      return { data: { session: { user: { id: 'student' } }, redirectType: null }, error: null }
    },
  }
  const href = `https://site.example/auth/callback?code=test-code&sb_flow_id=${flowId}&next=https://other.example`
  assert.equal(await completeAuthReturn(auth, href, 'callback'), 'signed-in')
})

test('callback requires a session and rejects recovery exchanges on the regular callback', async () => {
  const auth = { async exchangeCodeForSession() {
    return { data: { session: { user: { id: 'student' } }, redirectType: 'recovery' }, error: null }
  } }
  assert.equal(await completeAuthReturn(auth, 'https://site.example/reset-password?code=test-code', 'reset'), 'reset-ready')
  assert.equal(await completeAuthReturn(auth, 'https://site.example/auth/callback?code=test-code', 'callback'), 'invalid')
  auth.exchangeCodeForSession = async () => ({ data: { session: null, redirectType: null }, error: null })
  assert.equal(await completeAuthReturn(auth, 'https://site.example/auth/callback?code=test-code', 'callback'), 'invalid')
  auth.exchangeCodeForSession = async () => ({ data: { session: { user: { id: 'student' } }, redirectType: null }, error: null })
  assert.equal(await completeAuthReturn(auth, 'https://site.example/reset-password?code=test-code', 'reset'), 'invalid')
})

test('cancelled, expired and malformed callbacks give a retry result without a session exchange', async () => {
  const auth = { exchangeCodeForSession() { assert.fail('unexpected exchange') } }
  assert.equal(await completeAuthReturn(auth, 'https://site.example/auth/callback?error=access_denied&code=test-code', 'callback'), 'cancelled')
  assert.equal(await completeAuthReturn(auth, 'https://site.example/auth/callback#error=access_denied&error_code=otp_expired', 'callback'), 'expired')
  assert.equal(await completeAuthReturn(auth, 'https://site.example/auth/callback?code=one&sb_flow_id=first&sb_flow_id=second', 'callback'), 'invalid')
  assert.equal(await completeAuthReturn(auth, 'https://site.example/reset-password', 'reset'), 'invalid')
})
