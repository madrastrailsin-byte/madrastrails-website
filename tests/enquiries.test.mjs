import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { NextResponse } from 'next/server.js'
import ts from 'typescript'
import * as options from '../lib/enquiry-options.ts'
import { journeyCalendarDate } from '../lib/enquiries.ts'

// Exercise the actual handler without reading mail credentials or making requests.
const route = ts.transpileModule(
  readFileSync(new URL('../app/api/enquiries/route.ts', import.meta.url), 'utf8'),
  { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } },
).outputText

function fixture(allowed = true, mail = false) {
  const rows = []
  const messages = []
  const updates = []
  const db = {
    from(name) {
      assert.equal(name, 'enquiries')
      return {
        insert(row) { rows.push(row); return { error: null } },
        update(values) { return { eq(key, value) { updates.push({ key, value, values }) } } },
      }
    },
  }
  const modules = {
    'next/server': { NextResponse },
    '@/lib/enquiry-options': options,
    '@/lib/team/serverRequestLimits': { publicRequestAllowed: () => allowed },
    '@/lib/supabase/server': { getSupabaseAdmin: () => db },
  }
  const handler = {}
  const env = mail ? {
    RESEND_API_KEY: 'test-only',
    JOURNEY_ENQUIRY_FROM_EMAIL: 'from@example.invalid',
    JOURNEY_ENQUIRY_TO_EMAIL: 'sink@example.invalid',
  } : {}
  new Function('exports', 'require', 'process', 'fetch', route)(
    handler, key => modules[key], { env }, (url, options) => {
      if (!mail) assert.fail('Unexpected network request')
      messages.push({ url, ...JSON.parse(options.body) })
      return Response.json({ id: 'test-message' })
    },
  )
  const post = (body, headers = {}) => handler.POST(new Request('https://example.invalid/api/enquiries', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://example.invalid', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }))
  return { post, rows, messages, updates }
}

const callback = { type: 'callback', phone: '+91 9000000000', context: 'Flights' }

test('journey email preserves traveller counts and records the provider reference', async () => {
  const { post, rows, messages, updates } = fixture(true, true)
  const result = await post({
    type: 'journey-plan',
    journey: {
      destinations: [{ name: 'Japan' }],
      travellers: { adults: 2, children: 1, infants: 0, seniors: 3 },
      contactDetails: {
        fullName: 'Test Traveller', email: 'qa@example.invalid', mobile: '9000000000',
        preferredContact: 'email', consentToContact: true,
      },
    },
  })
  assert.equal(result.status, 200)
  assert.equal(messages.length, 1)
  assert.equal(messages[0].url, 'https://api.resend.com/emails')
  assert.deepEqual(messages[0].to, ['sink@example.invalid'])
  assert.match(messages[0].text, /^Adults: 2\nChildren: 1\nInfants: 0\nSenior citizens: 3$/m)
  assert.equal(updates.at(-1).key, 'reference')
  assert.equal(updates.at(-1).value, rows[0].reference)
  assert.equal(updates.at(-1).values.email_status, 'sent')
  assert.equal(updates.at(-1).values.email_provider_id, 'test-message')
})

test('cross-origin, non-JSON and oversized bodies never reach the database', async () => {
  const { post, rows } = fixture()
  assert.equal((await post(callback, { origin: 'https://elsewhere.invalid' })).status, 403)
  assert.equal((await post(callback, { 'sec-fetch-site': 'cross-site' })).status, 403)
  assert.equal((await post(callback, { 'content-type': 'text/plain' })).status, 415)
  assert.equal((await post(callback, { 'content-length': '32001' })).status, 413)
  assert.equal((await post('é'.repeat(16001))).status, 413)
  assert.equal((await post('{')).status, 400)
  assert.equal((await post({ ...callback, phone: '123' })).status, 400)
  assert.equal(rows.length, 0)
})

test('rate-limited enquiries stop before insert', async () => {
  const { post, rows } = fixture(false)
  assert.equal((await post(callback)).status, 429)
  assert.equal(rows.length, 0)
})

test('callback preserves supported context and acknowledges storage without sending mail', async () => {
  const { post, rows } = fixture()
  const result = await post(callback, { 'content-type': 'application/json; charset=utf-8' })
  assert.equal(result.status, 202)
  assert.equal((await result.json()).emailDelivered, false)
  assert.equal(rows.length, 1)
  assert.deepEqual(rows[0].payload, { phone: '+919000000000', context: 'Flights' })
})

test('planner keeps calendar days across timezones, enforces consent and stores all destinations', async () => {
  const prior = process.env.TZ
  try {
    for (const zone of ['Asia/Kolkata', 'Pacific/Auckland', 'America/Los_Angeles']) {
      process.env.TZ = zone
      const { post, rows } = fixture()
      const journey = {
        destinations: [{ name: 'Japan' }, { name: 'Italy' }],
        departure: journeyCalendarDate(new Date(2027, 0, 1)),
        returnDate: journeyCalendarDate(new Date(2027, 0, 8)),
        travellers: { adults: 2 },
        contactDetails: {
          fullName: 'Test Traveller', email: 'qa@example.invalid', mobile: '9000000000',
          preferredContact: 'phone', consentToContact: false,
        },
      }
      assert.equal((await post({ type: 'journey-plan', journey })).status, 400)
      assert.equal(rows.length, 0)
      journey.contactDetails.consentToContact = true
      assert.equal((await post({ type: 'journey-plan', journey })).status, 202)
      assert.equal(rows[0].travel_dates, '2027-01-01 → 2027-01-08')
      assert.equal(rows[0].destination, 'Japan, Italy')
    }
  } finally {
    if (prior === undefined) delete process.env.TZ
    else process.env.TZ = prior
  }
})

test('destination enquiry keeps the chosen contact method and rejects malformed email', async () => {
  const { post, rows } = fixture()
  const enquiry = {
    type: 'destination', name: 'Test Traveller', email: 'qa@example.invalid',
    experience: 'Visa assistance', destination: 'Japan', preferredContact: 'email',
    message: 'Please send visa information.',
  }
  assert.equal((await post({ ...enquiry, email: 'invalid' })).status, 400)
  assert.equal((await post(enquiry)).status, 202)
  assert.equal(rows.length, 1)
  assert.equal(rows[0].preferred_contact, 'email')
  assert.equal(rows[0].destination, 'Japan')
})
