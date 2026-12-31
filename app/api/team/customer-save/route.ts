import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { privateCustomerDb } from '@/lib/team/privateCustomerDb.server'
import { encryptContact } from '@/lib/team/customerContact.server'

export const runtime = 'nodejs'

const count = z.number().int().min(0).max(30)

const schema = z.object({
  id: z.string().uuid().nullable(),
  draftId: z.string().uuid().optional(),
  customer: z.object({
    customer_name: z.string().trim().min(1).max(200),
    phone: z.string().trim().min(1).max(80),
    email: z.string().email().max(254).nullable(),
    destination: z.string().trim().min(1).max(250),
    trip_type: z.enum(['domestic', 'international']).nullable().optional(),
    travel_date: z.iso.date(),
    adults: count,
    children: count,
    infants: count,
    seniors: count,
    child_ages: z.array(z.number().int().min(2).max(11)).max(30),
    number_of_days: z.number().int().min(1).max(3650).nullable(),
    hotel_category: z.string().max(50).nullable()
  }).strict().refine(c =>
    c.adults + c.children + c.infants + c.seniors > 0 &&
    c.child_ages.length === c.children
  )
}).strict()

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' }

  const fail = (status: number) =>
    NextResponse.json(
      { error: 'Unable to save customer details.' },
      { status, headers }
    )

  if (request.headers.get('origin') !== new URL(request.url).origin)
    return fail(403)

  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return fail(415)

  try {
    const db = await createSupabaseSessionClient()
    const { service, identity } = await privateCustomerDb(db)

    const input = schema.safeParse(await request.json())
    if (!input.success) return fail(400)

    const existing = input.data.id
    const id = existing?.toLowerCase()
      ?? input.data.draftId?.toLowerCase()
      ?? randomUUID()

    const { phone, email, ...details } = input.data.customer

    const payload = {
      ...details,
      ...encryptContact(id, { phone, email })
    }

    const { data, error } = await service.rpc('mt_customer_save', {
      ...identity, p_query: id, p_create: !existing, p_details: payload
    })

    if (error || !data) return fail(error?.code === '42501' ? 403 : 409)

    return NextResponse.json(data, { headers })
  } catch {
    return fail(500)
  }
}
