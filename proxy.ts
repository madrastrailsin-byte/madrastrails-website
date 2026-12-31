import { timingSafeEqual } from 'node:crypto'
import { createServerClient } from '@supabase/ssr'
import { allowTeamPath, teamActor } from './lib/team/authorization'
import { NextResponse, type NextRequest } from 'next/server'
import { browserPolicy } from './lib/team/csp.mjs'

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, '')
  const team = /^\/(?:api\/)?team(?:\/|$)/.test(path)
  // Vercel Preview is a separate password-protected copy of the clean public routes.
  // Never infer preview access or the deployment environment from a client header.
  const preview = process.env.VERCEL_ENV === 'preview' ||
    /^\/(?:candy-preview|plan\/atelier|our-story\/preview)(?:\/|$)/.test(path)
  if (preview) {
    const password = process.env.CANDY_PREVIEW_PASSWORD
    const headers = {
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Referrer-Policy': 'no-referrer',
    }

    if (!password) {
      return new NextResponse('Preview unavailable', {
        status: 503, headers
      })
    }

    const expected = Buffer.from(Buffer.from('madras:' + password).toString('base64'))
    const credentials = request.headers.get('authorization')?.match(/^Basic +([^ ]+)$/i)
    const supplied = Buffer.from(credentials?.[1] ?? '')
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      return new NextResponse('Private MadrasTrails preview', {
        status: 401,
        headers: {
          ...headers,
          'WWW-Authenticate': 'Basic realm="MadrasTrails Private Preview", charset="UTF-8"',
        },
      })
    }

    // No downstream page needs the browser's Basic credentials.
    const forwarded = new Headers(request.headers)
    forwarded.delete('authorization')
    if (!team) return NextResponse.next({ headers, request: { headers: forwarded } })
  }

  if (!team) return NextResponse.next()
  const api = path.startsWith('/api/')
  const headers: Record<string, string> = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex, nofollow, noarchive' }
  if (api && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)
      && request.headers.get('sec-fetch-site') === 'cross-site') {
    return new NextResponse(null, { status: 403, headers })
  }
  const nonce = api ? '' : Buffer.from(crypto.randomUUID()).toString('base64')
  if (nonce) headers['Content-Security-Policy'] = browserPolicy(nonce, { allowAnalytics: false })
  function nextResponse() {
    const forwarded = new Headers(request.headers)
    if (preview) forwarded.delete('authorization')
    if (nonce) {
      forwarded.set('x-nonce', nonce)
      forwarded.set('Content-Security-Policy', headers['Content-Security-Policy'])
    }
    return NextResponse.next({ request: { headers: forwarded } })
  }
  let response = nextResponse()
  for (const [key,value] of Object.entries(headers)) response.headers.set(key,value)
  if (path === '/team/login' || path === '/api/team/login' || path === '/api/team/activate') return response

  function deny(status: number) {
    if (!api && status === 401) {
      return NextResponse.redirect(new URL('/', request.url), { status: 303, headers })
    }
    return new NextResponse(null, { status, headers })
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return deny(503)
  if (!request.cookies.getAll().some(cookie => cookie.name.startsWith('sb-'))) return deny(401)
  try {
    const db = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookies) {
          cookies.forEach(({ name, value }) => request.cookies.set(name, value))
          response = nextResponse()
          cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    })
    const actor = await teamActor(db)
    if (!actor) return deny(401)
    if (!await allowTeamPath(db, actor, path)) return deny(403)
    for (const [key,value] of Object.entries(headers)) response.headers.set(key,value)
    return response
  } catch {
    return deny(503)
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|images/|videos/|fonts/|models/|textures/|hdri/|backgrounds/|favicon.ico).*)'],
}
