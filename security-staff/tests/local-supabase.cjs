// Run from a fresh disposable mt-staff-verify-only stack (port 56421) with
// the local CRM schema and staff.sql installed. Never use the shared lab.
async function main() {
const {execFileSync} = await import('node:child_process')
const {randomBytes, createHmac} = await import('node:crypto')
const assert = (await import('node:assert/strict')).default
const {createClient} = await import('@supabase/supabase-js')
const local = 'http://127.0.0.1:56421'
const status = execFileSync('supabase',['status','-o','env'],{encoding:'utf8',stdio:['ignore','pipe','ignore']})
assert(status.includes('API_URL="'+local+'"'))
const key = status.match(/^ANON_KEY="(.+)"$/m)[1]
function sql(input){
  return execFileSync('docker',['exec','-i','supabase_db_mt-staff-verify-only','psql','-XqAt','-v','ON_ERROR_STOP=1','-U','supabase_admin','postgres'],{input,encoding:'utf8'}).trim()
}
const client = () => createClient(local,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
function code(secret){
  const bits = [...secret.replace(/=+$/,'')].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')).join('')
  const counter=Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
  const digest=createHmac('sha1',Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2)))).update(counter).digest()
  return String((digest.readUInt32BE(digest[19]&15)&0x7fffffff)%1000000).padStart(6,'0')
}
function ok(result){
  if(result.error)throw new Error(result.error.code+' '+result.error.message)
  return result.data
}
async function denied(request){
  const r=await request
  assert.equal(r.error?.code,'42501')
  assert.equal(r.data,null)
}
async function blocked(c){
  await denied(c.rpc('staff_dashboard'))
  await denied(c.rpc('staff_register',{p_section:'Payments',p_page:1}))
  await denied(c.rpc('staff_bank_card'))
}
async function enroll(name){
  const c=client()
  const credentials={email:name+randomBytes(5).toString('hex')+'@example.test',password:randomBytes(24).toString('hex')}
  const user=ok(await c.auth.signUp(credentials)).user
  assert.match(user.id,/^[a-f0-9-]{36}$/)
  const ticket=sql(`begin; set local session_replication_role=replica; insert into public.team_members(user_id,username,role) values ('${user.id}','${name}','${name==='admin'?'admin':'staff'}');
    set local session_replication_role=origin; select mt_security.issue('${name}','isolated verification'); commit;`)
  ok(await c.auth.signInWithPassword(credentials))
  await blocked(c)
  const factor=ok(await c.auth.mfa.enroll({factorType:'totp'}))
  ok(await c.auth.mfa.challengeAndVerify({factorId:factor.id,code:code(factor.totp.secret)}))
  await blocked(c)
  ok(await c.rpc('mt_activate',{p_ticket:ticket}))
  assert.equal(ok(await c.rpc('mt_active',{p_fresh:true})),true)
  console.log(name,'AAL1 denied, unbound AAL2 denied, bound TOTP verified')
  return c
}
async function verify(){
  assert.equal(sql('select count(*) from public.team_members'),'0')
  await blocked(client())
  const admin=await enroll('admin')
  const sree=await enroll('sree')
  const subi=await enroll('subi')
  // Import synthetic historical ledger rows only. Restore normal triggers before all reads.
  sql(`begin;
    set local session_replication_role=replica;
    insert into public.team_queries(reference,owner_id,customer_name,phone,destination,travel_date,adults,status,trip_type)
    select username,user_id,'Sample','v1.test.0000000000000000.AA.0000000000000000000000','Sample',current_date,1,'Confirmed','domestic' from public.team_members;
    insert into public.team_booking_finance(query_id,booking_date,booked_by,sales_before_tax,customer_payable,is_personal)
    select id,current_date,owner_id,100,105,false from public.team_queries;
    insert into public.team_collections(query_id,payment_date,payer_name,amount,payment_mode)
    select id,current_date-i,'Fixture',i,'UPI' from public.team_queries,generate_series(1,13)i;
    insert into public.team_payments(query_id,payment_date,vendor_name,amount,payment_mode)
    select id,current_date,'Fixture',12,'Cash' from public.team_queries;
    insert into public.team_profit_release_approvals(id,query_id,reviewed_ledger,reserves,approved_amount,evidence,approved_by)
    select gen_random_uuid(),q.id,public.team_profit_review_ledger(q.id,public.team_posted_finance_state(q.id)),0,20,'Synthetic',m.user_id from public.team_queries q cross join public.team_members m where m.username='admin';
    commit;`)
  await blocked(admin)
  assert.equal(ok(await admin.from('team_queries').select('reference')).length,3)
  ok(await admin.rpc('get_team_finance_workspace'))
  for(const [name,c,other] of [['sree',sree,'subi'],['subi',subi,'sree']]){
    assert.deepEqual(ok(await c.from('team_queries').select('reference')),[{reference:name}])
    assert.deepEqual(ok(await c.from('team_queries').select('reference').eq('reference',other)),[])
    const data=ok(await c.rpc('staff_dashboard'))
    assert.deepEqual(data.business,{closed:3,sales:300,verified:60,estimated:null})
    assert.deepEqual(data.profit,{allocated:12,distributed:0,available:12})
    assert.equal(data.own.net,91)
    assert.equal(data.own.paid,12)
    for(const p_section of ['Client Accounts','Collections','Payments']){
      const page=ok(await c.rpc('staff_register',{p_section,p_page:1}))
      assert.equal(page.rows.length,p_section==='Collections'?12:1)
      assert(page.rows.every(r=>r.reference===name))
      if(p_section==='Collections'){
        assert.equal(page.rows[0].amount,1)
        assert.equal(ok(await c.rpc('staff_register',{p_section,p_page:2})).rows[0].amount,13)
      }
    }
    assert.deepEqual(ok(await c.rpc('staff_bank_card')),{qr:null})
    await denied(c.rpc('save_team_business_bank_qr',{p_png:null}))
    await denied(c.rpc('get_team_finance_workspace'))
    await denied(c.rpc('get_team_business_bank_workspace'))
    console.log(name,'posted finance, approved allocations, ownership, paging, QR and admin denials passed')
  }
  sql("update mt_security.sessions set activity=now()-interval '16 minutes' where uid=(select user_id from team_members where username='sree'); update mt_security.sessions set revoked=now() where uid=(select user_id from team_members where username='subi');")
  await blocked(sree)
  await blocked(subi)
  console.log('Idle and revoked sessions denied using original access tokens')
}
await verify()
}
main().catch(e=>{console.error(e.message.slice(0,170),e.stack.split('\n').find(l=>l.includes('local-supabase.cjs:')));process.exitCode=1})
