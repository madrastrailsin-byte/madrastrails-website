/** Explicit resource origins; preserve statically rendered public pages. */
export function browserPolicy(nonce = '', options = {}) {
  const { allowAnalytics = true } = options
  const sources = []
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (raw) {
    const u = new URL(raw)
    if (u.username || u.password || !['https:', 'http:'].includes(u.protocol) || (u.protocol === 'http:' && !['127.0.0.1', 'localhost'].includes(u.hostname))) throw new Error('Invalid Supabase CSP origin')
    sources.push(u.origin, u.origin.replace(/^http/, 'ws'))
  }
  const http = sources.filter(s => s.startsWith('http'))
  const scripts = nonce ? ["'self'", "'nonce-" + nonce + "'", "'strict-dynamic'"] : ["'self'", "'unsafe-inline'"]
  if (process.env.NODE_ENV !== 'production') scripts.push("'unsafe-eval'")
  if (allowAnalytics) scripts.push('https://www.googletagmanager.com')
  const imgSources = [
    "'self'", 'data:', 'blob:', 'https://images.unsplash.com',
    ...http,
    ...(allowAnalytics ? ['https://www.google-analytics.com', 'https://www.googletagmanager.com'] : []),
  ]
  const connectSources = [
    "'self'",
    ...sources,
    ...(allowAnalytics
      ? [
          'https://www.google-analytics.com',
          'https://*.google-analytics.com',
          'https://*.analytics.google.com',
          'https://www.googletagmanager.com',
        ]
      : []),
  ]
  return [
    "default-src 'self'", 'script-src ' + scripts.join(' '), "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    'img-src ' + imgSources.join(' '),
    "font-src 'self' data:", 'connect-src ' + connectSources.join(' '),
    "media-src 'self' blob:", "worker-src 'self' blob:", "frame-src 'none'",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "manifest-src 'self'",
  ].join('; ')
}
