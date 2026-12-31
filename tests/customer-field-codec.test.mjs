import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { encryptSensitive, decryptSensitive } from '../lib/team/sensitiveCrypto.server.ts'
import { transformCustomerFields, billingFields, travelFields, contactFields, phoneSearchTerm } from '../lib/team/customerFieldCodec.ts'
const key = randomBytes(32), id = '00000000-0000-4000-8000-000000000001'
const encode = (value,scope) => encryptSensitive(value,scope,'synthetic',key)
const decode = (value,scope) => decryptSensitive(value,scope,()=>key)
for (const [table,fields] of [['team_queries',contactFields],['team_customer_billing_details',billingFields],['team_query_travel_details',travelFields]]) {
  test(`Protected ${table} fields round-trip with nulls and Unicode`,()=>{
    const data = Object.fromEntries(fields.map((f,i)=>[f,i===1?null:`மாதிரி ${f} ${i}`]))
    const encrypted=transformCustomerFields(table,id,data,fields,encode)
    assert.deepEqual(transformCustomerFields(table,id,encrypted,fields,decode),data)
    for(const f of fields) if(data[f]!==null) assert.ok(!encrypted[f].includes(data[f]))
  })
}
test('Protected fields reject missing data',()=>assert.throws(()=>transformCustomerFields('team_queries',id,{},contactFields,encode)))
test('Billing ciphertext cannot be transplanted to another field',()=>{
  const value=encode('synthetic',['team_customer_billing_details',id,'billing_address'])
  assert.throws(()=>decode(value,['team_customer_billing_details',id,'gstin']))
})
test('Phone search requires at least three digits and rejects names/references',()=>{
  assert.equal(phoneSearchTerm('+91 (123) 456'), '91123456')
  for(const value of ['12','MT-2026-0001','sample','', '1'.repeat(81)]) assert.equal(phoneSearchTerm(value),null)
})
