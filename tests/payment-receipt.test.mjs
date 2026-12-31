import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import ts from 'typescript'
import {registeredBusiness} from '../lib/team/registeredBusiness.ts'
import {payerTypes, validGstin} from '../lib/team/recipient.ts'

function component(path) {
  const source = readFileSync(new URL('../app/team/' + path, import.meta.url),'utf8')
  const js = ts.transpileModule(source, {
    fileName:path, compilerOptions:{module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.ReactJSX},
  }).outputText
  const require = createRequire(import.meta.url)
  const exports = {}
  const mocks = {
    '@/lib/team/registeredBusiness':{registeredBusiness},
    '@/lib/team/recipient':{payerTypes},
    '@/app/team/ReturnToDashboard':{default:()=>null},
    './receipt.module.css':{default:{}},
    '../../lib/supabase/browser':{},
  }
  Function('exports','require',js)(exports, name => mocks[name] ?? require(name))
  return exports.default
}

test('staff and admin payment forms require the same purpose choices', () => {
  const Entry = component('FinanceEntry.tsx')
  for (const section of ['Collections','Payments']) for (const requestOnly of [true,false]) {
    const html = renderToStaticMarkup(createElement(Entry,{
      section, requestOnly, bookings:[{id:'demo',customer_name:'Demo',reference:'Demo'}],
      supplierNames:section==='Payments'?['Demo vendor']:undefined,
    }))
    const select = html.match(/<select[^>]*name="purpose"[^>]*>[\s\S]*?<\/select>/)?.[0]
    assert.ok(select?.includes('required'))
    for (const name of ['Booking Advance','Partial Payment','Final Settlement','Flight Tickets',
      'Seat Selection','Visa','Travel Insurance','Other']) assert.ok(select.includes('>'+name+'<'))
  }
})

test('receipt renders the corrected purpose, actual party, rupees in words and separate billing identity', () => {
  const Receipt = component('receipts/[id]/ReceiptClient.tsx')
  const issued = {receipt_number:'MT-DEMO',revision:1,amount:150000,customer_name:'Demo customer',
    payment_date:'2026-12-15',issued_at:'2026-12-16',booking_reference:'DEMO-BOOKING',
    destination:'Demo trip',payment_mode:'UPI',transaction_reference:'DEMO-REFERENCE',
    payer_name:'Demo payer',purpose:'Booking Advance'}
  const billing = {name:'Demo business',address:'Synthetic street',gstin:'29ZZZCZ0000Z1ZX'}
  const render = details => renderToStaticMarkup(createElement(Receipt,{issued,billing:details}))
  assert.ok(validGstin(registeredBusiness.gstin))
  const html = render(billing)
  for (const value of [registeredBusiness.gstin,registeredBusiness.name,registeredBusiness.address,
    ...Object.values(billing),issued.customer_name,issued.payer_name,issued.transaction_reference,
    'Booking Advance','1,50,000','One Lakh Fifty Thousand','not a tax invoice','Corrected copy']) {
    assert.ok(html.includes(value),value)
  }
  assert.ok(!render(null).includes('Billing entity'))
})
