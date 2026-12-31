// Disposable empty cluster only. Actual Next handler, synthetic session, local SQL adapter.
async function main() {
const assert = (await import('node:assert/strict')).default
const fs = await import('node:fs')
const ts = (await import('typescript')).default
const {execFileSync,spawnSync} = await import('node:child_process')
const socket = process.env.MT_TEST_SOCKET || process.cwd()+'/.s'
assert.ok(socket.startsWith('/') && !socket.includes(','), 'Use an isolated local PostgreSQL socket')
const fixture = execFileSync('python3',['security-staff/fixture.py'],{encoding:'utf8'}).split('set local role authenticated;')[0]
const scopes = fs.readFileSync('security-batch-a/enforce.sql','utf8')
const billing = fs.readFileSync('security-batch-c/privacy.sql','utf8')
const setup = fixture + scopes.slice(scopes.indexOf('create function mt_security.customer_actor'),scopes.indexOf('create function public.mt_customer_contact'))
  + billing.slice(billing.indexOf('create or replace function public.mt_customer_billing_read'),billing.indexOf('create or replace function public.mt_customer_billing_write'))
const id = '00000000-0000-4000-8000-000000000001'
let actor,owner,expired,called
const service = {
  rpc(name,args) {
    assert.equal(name,'mt_customer_billing_read')
    assert.equal(args.p_query,id)
    assert.equal(args.p_actor,actor)
    assert.equal(args.p_session,actor)
    const input = setup + `
      update team_queries set id='${id}' where owner_id=md5('${owner}')::uuid;
      ${expired ? "update mt_security.sessions set activity=now()-interval '16 minutes';" : ''}
      set local role service_role;
      select mt_customer_billing_read(md5('${actor}')::uuid,md5('${actor}')::uuid,'${id}',false);
      rollback;`
    const run = spawnSync('psql',['-X','-q','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-h',socket,'-p','55478','postgres'],{input,encoding:'utf8'})
    assert.match(run.stderr,/42501: Access denied/)
    assert.match(run.stderr,/customer_scope/)
    called=true
    return {error:{code:'42501'}}
  }
}
const recipient = {}
const options = {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}
const recipientJS = ts.transpileModule(fs.readFileSync('lib/team/recipient.ts','utf8'),options).outputText
new Function('exports','require',recipientJS)(recipient,key=>module.require(key))
const dependencies = {
  '@/lib/team/recipient':recipient,
  '@/lib/supabase/session':{createSupabaseSessionClient:()=>({})},
  '@/lib/team/privateCustomerDb.server':{privateCustomerDb:()=>({actor:{role:'staff'},identity:{p_actor:actor,p_session:actor},service})},
  '@/lib/team/customerBilling.server':{}
}
const route = {}
const source = fs.readFileSync('app/api/team/customer-billing/route.ts','utf8')
const js = ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
new Function('exports','require',js)(route,key=>dependencies[key]??module.require(key))
async function test(){
  for ([actor,owner,expired] of [['sree','subi',false],['subi','sree',false],['sree','sree',true]]) {
    called=false
    const response=await route.POST(new Request('http://localhost/api/team/customer-billing',{
      method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({mode:'read',id})
    }))
    assert.equal(called,true)
    assert.equal(response.status,403)
    assert.deepEqual(await response.json(),{error:'Customer details unavailable.'})
    console.log(actor,owner,expired?'expired':'cross-owner',response.status)
  }
}
await test()
}
main().catch(error=>{console.error(error);process.exitCode=1})
