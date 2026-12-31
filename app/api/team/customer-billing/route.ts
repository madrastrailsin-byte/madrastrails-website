import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'
import {
  recipientSchema,
  verifiedSchema,
  addressText,
} from '@/lib/team/recipient'
import { z } from 'zod'
import { createSupabaseSessionClient } from '@/lib/supabase/session'
import { privateCustomerDb } from '@/lib/team/privateCustomerDb.server'
import {
  billingFields,
  travelFields,
  protectFields,
  revealFields,
} from '@/lib/team/customerBilling.server'

export const runtime = 'nodejs'
const address = z
  .object({
    billing_address: z.string().trim().min(1).max(1500),
    address_line_1: z.string().trim().min(1).max(1000),
    address_line_2: z.string().trim().max(200).nullable(),
    city: z.string().trim().min(1).max(150),
    state: z.string().trim().min(1).max(150),
    postal_code: z.string().regex(/^[1-9][0-9]{5}$/),
    country: z.literal('India'),
    place_of_supply: z.string().trim().min(1).max(150),
  })
  .strict()
const travel = z
  .object({
    departure_state: z.string().max(150).nullable(),
    departure_city: z.string().max(150).nullable(),
    special_requirements: z.string().max(2000).nullable(),
  })
  .strict()
const schema = z.discriminatedUnion('mode', [
  z.object({ id: z.string().uuid(), mode: z.literal('read') }).strict(),
  z.object({ id: z.string().uuid(), mode: z.literal('invoice-read') }).strict(),
  z
    .object({
      id: z.string().uuid(),
      mode: z.literal('address'),
      data: address,
    })
    .strict(),
  z
    .object({
      id: z.string().uuid(),
      mode: z.literal('profile'),
      data: recipientSchema,
    })
    .strict(),
  z
    .object({
      id: z.string().uuid(),
      mode: z.literal('verify'),
      data: verifiedSchema,
    })
    .strict(),
  z
    .object({ id: z.string().uuid(), mode: z.literal('travel'), data: travel })
    .strict(),
])
const headers = { 'Cache-Control': 'private, no-store' }
const fail = (status: number) =>
  NextResponse.json(
    { error: 'Customer details unavailable.' },
    { status, headers },
  )

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[CRM Origin Mismatch]', {
        origin: request.headers.get('origin'),
        expected: new URL(request.url).origin
      })
    }
    return fail(403)
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return fail(415)
  try {
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) return fail(400)
    const { actor, service, identity } = await privateCustomerDb(
      await createSupabaseSessionClient(),
    )
    const input = parsed.data
    const id = input.id.toLowerCase()
    if (
      input.mode === 'profile' ||
      input.mode === 'verify' ||
      input.mode === 'invoice-read'
    ) {
      if (input.mode === 'verify' && actor.role !== 'admin') return fail(403)
      const table = 'team_customer_billing_details'
      const scope = { ...identity, p_query: id }
      if (input.mode === 'invoice-read') {
        const { data, error } = await service.rpc('mt_recipient_read', scope)
        if (error || !data) {
          if (process.env.NODE_ENV === 'development') {
            console.error('[CRM Billing RPC]', error?.code ?? 'NO_DATA')
          }
          return fail(error?.code === '42501' ? 403 : 503)
        }
        const b = revealFields(table, id, data.billing, [
          ...billingFields,
          'recipient_profile',
        ])
        const { recipient_profile, ...fields } = b ?? {}
        return NextResponse.json(
          {
            billing: b
              ? {
                  ...fields,
                  recipient: recipient_profile
                    ? JSON.parse(recipient_profile)
                    : null,
                }
              : null,
            version: data.version,
            verified: data.verified === true,
          },
          { headers },
        )
      }
      const {
        line1,
        line2,
        city,
        state,
        pin,
        country,
        gstin,
        place,
        version,
        ...recipient
      } = input.data
      const encrypted = protectFields(table, id, {
        billing_address: addressText(input.data),
        address_line_1: line1,
        address_line_2: line2 || null,
        city,
        state,
        postal_code: pin,
        country,
        gstin: gstin || null,
        place_of_supply: place,
        recipient_profile: JSON.stringify(recipient),
      })
      const { data, error } = await service.rpc('mt_recipient_write', {
        ...scope,
        p_data: encrypted,
        p_version: version,
        p_verify: input.mode === 'verify',
        p_supply: createHash('sha256').update(place).digest('hex'),
      })
      if (error || !data) return fail(error?.code === '42501' ? 403 : 409)
      return NextResponse.json({ version: data }, { headers })
    }
    if (input.mode === 'read') {
      const { data, error } = await service.rpc('mt_customer_billing_read', {
        ...identity,
        p_query: id,
        p_invoice: false,
      })
      if (error || !data) {
          if (process.env.NODE_ENV === 'development') {
            console.error('[CRM Billing RPC]', error?.code ?? 'NO_DATA')
          }
          return fail(error?.code === '42501' ? 403 : 503)
        }
      const fields = billingFields.filter(
        (f) => f !== 'gstin' && f !== 'place_of_supply',
      )
      return NextResponse.json(
        {
          billing: revealFields(
            'team_customer_billing_details',
            id,
            data.billing,
            fields,
          ),
          travel: revealFields(
            'team_query_travel_details',
            id,
            data.travel,
            travelFields,
          ),
          managed: data.managed === true,
        },
        { headers },
      )
    }
    // Explicit re-narrowing also keeps the write payload closed to unknown fields.
    if (!('data' in input)) return fail(400)
    const table =
      input.mode === 'travel'
        ? 'team_query_travel_details'
        : 'team_customer_billing_details'
    const { error } = await service.rpc('mt_customer_billing_write', {
      ...identity,
      p_query: id,
      p_mode: input.mode,
      p_data: protectFields(table, id, input.data),
    })
    if (error) return fail(error.code === '42501' ? 403 : 409)
    return NextResponse.json({ ok: true }, { headers })
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[CRM Billing]', error instanceof Error
        ? error.name : 'Unknown error')
    }
    return fail(503)
  }
}
