import { NextResponse } from 'next/server'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { privateCustomerDb } from '@/lib/team/privateCustomerDb.server'
import { revealCustomerData } from '@/lib/team/sensitiveKeys.server'
import { phoneSearchTerm } from '@/lib/team/customerFieldCodec'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' }

  const fail = (status: number) =>
    NextResponse.json({ error: 'Search unavailable' }, { status, headers })

  if (request.headers.get('origin') !== new URL(request.url).origin)
    return fail(403)

  try {
    const db = await createSupabaseSessionClient()
    const { service, identity } = await privateCustomerDb(db)
    const body = await request.json()
    if (typeof body?.term !== 'string' || body.term.length > 80) return fail(400)
    const term = phoneSearchTerm(body.term)
    if (!term)
      return NextResponse.json({ ids: [] }, { headers })
    const { data, error } = await service.rpc('mt_customer_search_rows', identity)
    if (error || !Array.isArray(data)) return fail(error?.code === '54000' ? 429 : 503)
    const ids: string[] = []
    for (const row of data) {
      const phone = revealCustomerData(row.phone, ['team_queries', row.id, 'phone'])
      if (phone.replace(/[^0-9]/g, '').includes(term)) ids.push(row.id)
    }

    return NextResponse.json({ ids }, { headers })
  } catch {
    return fail(500)
  }
}
