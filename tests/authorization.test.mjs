import test from 'node:test'
import assert from 'node:assert/strict'
import { currentTeamSession, teamActor, allowTeamPath } from '../lib/team/authorization.ts'

const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
const members = ['admin','sree','subi'].map((username,i) =>
  ({ username, user_id: id(i), role: i ? 'staff' : 'admin' }))
function fixture(member, error = null) {
  const rows = {
    team_members: member ? [member] : [],
    team_queries: [1,2].map(i => ({ id:id(i+10), owner_id:id(i) })),
    team_vendor_quotes: [1,2].map(i => ({ id:id(i+20), query_id:id(i+10) })),
  }
  return {
    rpc: async () => ({ data: true }),
    auth: { getUser: async () => ({ data:{user:member && {id:member.user_id}} }) },
    from(table) {
      let result = rows[table]
      return {
        select() { return this },
        eq(key,value) { result = result.filter(row => row[key] === value); return this },
        async maybeSingle() { return { data:result[0], error } },
      }
    },
  }
}
for (const [i,m] of members.entries()) {
  test(['Gideon','Sree','Subi'][i] + ' route and ownership matrix', async () => {
    const db = fixture(m)
    const actor = await teamActor(db)
    assert.equal(actor.id,m.user_id)
    for (const j of [1,2]) {
      const query = '/team/queries/'+id(j+10)
      const quote = query+'/quotes/'+id(j+20)
      for (const path of [query,query+'/price-history',query+'/quotes',quote,quote+'/pricing',quote+'/itinerary',quote+'/itinerary/print']) {
        assert.equal(await allowTeamPath(db,actor,path), i===0 || i===j,path)
      }
      assert.equal(await allowTeamPath(db,actor,query+'/quotes/'+id(23-j)),false)
    }
    for (const page of ['receipts','tax-invoices','audit-documents'])
      assert.equal(await allowTeamPath(db,actor,'/team/'+page+'/'+id(30)),i===0)
    for (const path of ['/team/unknown','/api/team/unknown','/team/queries/'+id(99),'/team/queries/bad'])
      assert.equal(await allowTeamPath(db,actor,path),false)
  })
}
test('anonymous, missing role, unknown member, role mismatch and read errors fail closed',async () => {
  for (const m of [null,{user_id:id(8)}, {...members[1],username:'other'}, {...members[2],role:'admin'}, {...members[0],role:'staff'}])
    assert.equal(await teamActor(fixture(m)),null)
  assert.equal(await teamActor(fixture(members[1],new Error())),null)
})
test('missing AAL2, revoked sessions and authorization service errors deny team routes', async () => {
  for (const result of [{data:false},{data:null},{data:true,error:{code:'42501'}}]) {
    const db = fixture(members[0])
    db.rpc = async name => { assert.equal(name,'mt_active'); return result }
    assert.equal(await teamActor(db), null)
  }
})

test('Both staff can access only their own approved receipts', async () => {
  for (const member of members.slice(1)) {
    const db = fixture(member)
    const actor = await teamActor(db)
    const own = id(100)
    const other = id(101)
    const pending = id(102)

    db.rpc = async (name, args) => {
      assert.equal(name, 'read_approved_receipt')
      return {
        data: args.collection_id === own
          ? { receipt_number: 'MT-RCPT-TEST' }
          : null
      }
    }

    assert.equal(await allowTeamPath(
      db, actor, '/team/receipts/' + own), true)

    assert.equal(await allowTeamPath(
      db, actor, '/team/receipts/' + other), false)

    assert.equal(await allowTeamPath(
      db, actor, '/team/receipts/' + pending), false)

    db.rpc = async () => ({
      data: null, error: { code: '42501' }
    })

    assert.equal(await allowTeamPath(
      db, actor, '/team/receipts/' + own), false)
  }
})

test('routine operations need one verified session and reject missing or mismatched identities', async () => {
  for (const m of members) {
    const member = {id:m.user_id, username:m.username, role:m.role}
    const valid = {active:true, session:id(91), member}
    let calls = 0
    const db = {rpc: async name => {
      assert.equal(name,'mt_status')
      calls++
      return {data:valid}
    }}
    assert.deepEqual(await currentTeamSession(db), {...member, session:id(91)})
    assert.equal(calls,1)
    for (const patch of [{active:false},{member:null},{session:null},
      {member:{...member,role:m.role==='staff'?'admin':'staff'}}]) {
      assert.equal(await currentTeamSession({rpc:async()=>({data:{...valid,...patch}})}),null)
    }
    assert.equal(await currentTeamSession({rpc:async()=>({data:valid,error:{code:'42501'}})}),null)
  }
})
