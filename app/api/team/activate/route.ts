import { createHash, randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseSessionClient } from '@/lib/supabase/session'

export async function POST(request: NextRequest) {
  const headers = { 'Cache-Control': 'private, no-store' }
  const denied = () => new NextResponse(null, { status: 403, headers })
  const origin = request.headers.get('origin')
  const localLoopback = process.env.NODE_ENV === 'development' &&
    request.headers.get('host') === '127.0.0.1:3100' && origin === 'http://127.0.0.1:3100'
  if ((!origin || (origin !== request.nextUrl.origin && !localLoopback)) ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json') return denied()
  const input = await request.json().catch(() => null)
  if (!input || typeof input.ticket !== 'string' || input.ticket.length > 100 ||
      typeof input.label !== 'string' || input.label.length > 60) return denied()
  const db = await createSupabaseSessionClient()
  const secure = process.env.NODE_ENV === 'production' || request.nextUrl.protocol === 'https:'
  const name = secure ? '__Host-mt-device' : 'mt-local-device'
  const previous = request.cookies.get(name)?.value
  const label = input.label.trim()
  const token = previous && /^[a-f0-9]{64}$/.test(previous) ? previous : randomBytes(32).toString('hex')
  const activate = (value: string) => db.rpc('mt_activate', {
    p_ticket: input.ticket.trim() || null,
    p_device_hash: createHash('sha256').update(value).digest('hex'),
    p_label: label || null,
  })
  let value = token
  let result = await activate(value)
  if (result.error?.code === '23505' && label) {
    // A previously revoked browser may be registered again only after new MFA.
    value = randomBytes(32).toString('hex')
    result = await activate(value)
  }
  if (result.error) return denied()
  const response = NextResponse.json({ trusted: result.data === true }, { headers })
  if (result.data === true && label) response.cookies.set(name, value, {
    httpOnly: true, secure, sameSite: 'strict', path: '/', maxAge: 30 * 86400,
  })
  return response
}
