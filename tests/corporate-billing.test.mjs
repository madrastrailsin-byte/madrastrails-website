import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  billTo,
  verifiedSchema,
  recipientSchema,
  payerLabel,
} from '../lib/team/recipient.ts'
import {
  encryptSensitive,
  decryptSensitive,
} from '../lib/team/sensitiveCrypto.server.ts'

const billing = {
  line1: '42 Synthetic Road',
  line2: '',
  state: 'Karnataka',
  city: 'Test City',
  pin: '560001',
  country: 'India',
}
const recipient = {
  type: 'company',
  registration: 'registered',
  name: 'Synthetic & Co',
  pan: 'ZZZCZ0000Z',
  gstin: '29ZZZCZ0000Z1ZX',
  place: 'Karnataka (29)',
  district: 'Test District',
  contact: 'Test contact',
  email: 'billing@example.invalid',
  reference: 'PO-SYNTHETIC',
}
const profile = { billing, recipient, version: randomUUID(), verified: true }
const input = { ...billing, ...recipient, version: profile.version }
test('reviewed corporate draft renders only the actual recipient and PO', () => {
  const party = billTo(profile)
  assert.ok(party)
  const src = readFileSync(
    new URL('../app/team/InvoiceRecipient.tsx', import.meta.url),
    'utf8',
  )
  const out = ts.transpileModule(src, {
    fileName: 'InvoiceRecipient.tsx',
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText
  const mod = {}
  Function('exports', 'require', out)(mod, createRequire(import.meta.url))
  const html = renderToStaticMarkup(
    createElement(mod.InvoiceRecipient, { party }),
  )
  for (const part of [
    'Synthetic &amp; Co',
    'PO-SYNTHETIC',
    recipient.gstin,
    'State code 29',
    'Test District',
  ])
    assert.ok(html.includes(part))
  assert.ok(!html.includes(recipient.email))
  assert.deepEqual(billTo({ ...profile, verified: false }), party)
  assert.equal(billTo({ ...profile, version: null }), null)
})
test('rejects bad GSTIN checksum, state, PAN, status, email, extra authority and missing name', () => {
  for (const patch of [
    { gstin: '29ZZZCZ0000Z1ZY' },
    { gstin: 'invalid' },
    { state: 'Tamil Nadu' },
    { pan: 'ZZZCZ0001Z' },
    { registration: 'unregistered' },
    { email: 'bad' },
    { verified: true },
    { name: ' ' },
  ])
    assert.equal(
      recipientSchema.safeParse({ ...input, ...patch }).success,
      false,
    )
})
test('no tax defaults from recipient type and supply independent of billing state', () => {
  const other = {
    ...input,
    place: 'Tamil Nadu (33)',
    registration: 'unregistered',
    gstin: '',
  }
  assert.equal(verifiedSchema.parse(other).place, other.place)
  assert.ok(
    verifiedSchema.safeParse({ ...other, type: 'individual', pan: '' }).success,
  )
  assert.ok(
    !verifiedSchema.safeParse({ ...other, registration: 'unknown' }).success,
  )
  assert.ok(!verifiedSchema.safeParse({ ...other, place: '' }).success)
})
test('payer attribution is independent of traveller and billing party, no legacy guess', () => {
  for (const [type, display] of Object.entries({
    company: 'Company / Business',
    individual: 'Individual',
    third_party: 'Third party',
  }))
    assert.equal(
      payerLabel('Separate payer', type),
      'Separate payer · ' + display,
    )
  assert.equal(payerLabel('Original'), 'Original')
  assert.equal(billTo(profile).name, recipient.name)
})
test('corporate envelope scoped to booking and column', () => {
  const key = randomBytes(32),
    scope = ['team_customer_billing_details', randomUUID(), 'recipient_profile']
  const ciphertext = encryptSensitive(
    JSON.stringify(recipient),
    scope,
    'synthetic',
    key,
  )
  assert.ok(!ciphertext.includes(recipient.pan))
  assert.deepEqual(
    JSON.parse(decryptSensitive(ciphertext, scope, () => key)),
    recipient,
  )
  assert.throws(() =>
    decryptSensitive(ciphertext, [scope[0], randomUUID(), scope[2]], () => key),
  )
})

// Compile the actual handler with isolated dependencies. No session or network client is loaded.
import * as rules from '../lib/team/recipient.ts'
import * as codec from '../lib/team/customerFieldCodec.ts'
test('billing route rejects staff verification, enforces the closed payload and round-trips a sealed admin recipient', async () => {
  const require = createRequire(import.meta.url)
  const key = randomBytes(32)
  const id = randomUUID()
  const actor = { role: 'staff' }
  let row,
    calls = 0
  const service = {
    rpc: async (name, args) => {
      calls++
      assert.equal(args.p_query, id)
      if (name === 'mt_recipient_write') {
        assert.equal(args.p_verify, true)
        assert.equal(args.p_version, profile.version)
        assert.match(args.p_supply, /^[a-f0-9]{64}$/)
        row = args.p_data
        return { data: profile.version }
      }
      assert.equal(name, 'mt_recipient_read')
      return {
        data: { billing: row, version: profile.version, verified: true },
      }
    },
  }
  const mocks = {
    'next/server': { NextResponse: Response },
    '@/lib/team/recipient': rules,
    '@/lib/supabase/session': { createSupabaseSessionClient: async () => ({}) },
    '@/lib/team/privateCustomerDb.server': {
      privateCustomerDb: async () => ({ actor, service, identity: {} }),
    },
    '@/lib/team/customerBilling.server': {
      ...codec,
      protectFields: (t, q, data) =>
        codec.transformCustomerFields(
          t,
          q,
          data,
          Object.keys(data),
          (v, scope) => encryptSensitive(v, scope, 'test', key),
        ),
      revealFields: (t, q, data, fields) =>
        codec.transformCustomerFields(t, q, data, fields, (v, scope) =>
          decryptSensitive(v, scope, () => key),
        ),
    },
  }
  const file = readFileSync(
    new URL('../app/api/team/customer-billing/route.ts', import.meta.url),
    'utf8',
  )
  const js = ts.transpileModule(file, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText
  const api = {}
  Function('exports', 'require', js)(api, (n) => mocks[n] ?? require(n))
  const send = (mode, data) =>
    api.POST(
      new Request('http://localhost/api/team/customer-billing', {
        method: 'POST',
        headers: {
          origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mode, data, id }),
      }),
    )
  assert.equal((await send('verify', input)).status, 403)
  assert.equal(calls, 0)
  actor.role = 'admin'
  assert.equal(
    (await send('verify', { ...input, reviewed_by: id })).status,
    400,
  )
  assert.equal(
    (await send('verify', { ...input, state: 'Kerala' })).status,
    400,
  )
  assert.equal((await send('verify', input)).status, 200)
  assert.ok(Object.values(row).every((v) => v === null || v.startsWith('v1.')))
  const read = await send('invoice-read')
  assert.equal(read.headers.get('Cache-Control'), 'private, no-store')
  const result = await read.json()
  assert.equal(result.billing.recipient.name, recipient.name)
  assert.equal(result.billing.gstin, recipient.gstin)
  assert.equal(result.billing.recipient.pan, recipient.pan)
  assert.equal(result.verified, true)
})

test('billing validation identifies the exact editable field', () => {
  for (const [field, value] of Object.entries({
    state: '', registration: 'unknown', place: 'Karnataka (01)', gstin: 'bad',
    pin: '111', district: '', pan: 'bad', name: ' ', line1: '', city: '',
  })) {
    const parsed = recipientSchema.safeParse({ ...input, [field]: value })
    assert.equal(parsed.success, false)
    assert.ok(parsed.error.issues.some(issue => issue.path[0] === field), field)
  }
})

test('saved line two survives without a second address control or duplicate text', () => {
  for (const line1 of ['42 Synthetic Road', '42 Synthetic Road, Suite 2']) {
    const party = billTo({ ...profile, billing: { ...billing, line1, line2: 'Suite 2' } })
    assert.equal(party.address.split('Suite 2').length, 2)
  }
})
