export const AUTH_PATHS = {
  login: '/login',
  register: '/register',
  onboarding: '/onboarding',
  recovery: '/forgot-password',
  reset: '/reset-password',
  callback: '/auth/callback',
}

export function getAuthScreen(pathname) {
  const path = pathname.replace(/\/$/, '')
  return Object.keys(AUTH_PATHS).find((screen) => AUTH_PATHS[screen] === path) ?? null
}

function getPublicUrl(value) {
  if (!value) return null

  try {
    const url = new URL(value)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (url.username || url.password) return null
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null
    return url
  } catch {
    return null
  }
}

export function getPublicAuthConfig(env) {
  const supabaseUrl = getPublicUrl(env.VITE_SUPABASE_URL)
  const platformUrl = getPublicUrl(env.VITE_LEARNING_PLATFORM_URL)
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  return {
    supabaseUrl: supabaseUrl?.origin ?? null,
    publishableKey: key?.startsWith('sb_publishable_') ? key : null,
    platformUrl: platformUrl?.href ?? null,
  }
}

export async function completeAuthReturn(auth, href, screen) {
  const url = new URL(href)
  const fragment = new URLSearchParams(url.hash.slice(1))
  const providerError = url.searchParams.get('error') || fragment.get('error')
  const errorCode = url.searchParams.get('error_code') || fragment.get('error_code')
  const codes = url.searchParams.getAll('code')
  const flowIds = url.searchParams.getAll('sb_flow_id')

  if (errorCode === 'otp_expired') return 'expired'
  if (providerError === 'access_denied' && !errorCode) return 'cancelled'
  if (providerError || errorCode || codes.length !== 1 || !codes[0] || flowIds.length > 1) return 'invalid'

  const { data, error } = await auth.exchangeCodeForSession(codes[0], { flowId: flowIds[0] })
  if (error || !data.session?.user) return 'invalid'

  const isRecovery = data.redirectType === 'recovery'
  if (screen === 'reset') return isRecovery ? 'reset-ready' : 'invalid'
  return isRecovery ? 'invalid' : 'signed-in'
}
