import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const sql=file('security-batch-c/privacy.sql')
test('Privacy log schema excludes sensitive value columns',()=>{
 const schema=sql.split('CREATE TABLE mt_security.privacy_events (')[1].split(');')[0]
 assert.doesNotMatch(schema,/\b(?:phone|email|cipher|amount|address|password|payload|notes)\s+(?:text|jsonb|numeric|bytea)\b/)
 assert.match(sql,/REVOKE ALL ON mt_security\.privacy_events FROM PUBLIC,anon,authenticated,service_role/)
})
test('Identity correction is atomic and retired reads are filtered in candidate SQL',()=>{
 assert.match(sql,/identity_scope\(p_actor,p_session,p_query,true,true\)/)
 assert.match(sql,/WHERE id=p_record AND query_id=p_query AND retired_at IS NULL FOR UPDATE/)
 assert.match(sql,/retired_at=clock_timestamp\(\)/)
 assert.match(sql,/INSERT INTO mt_security\.identity_replacements/)
 assert.match(sql,/WHERE id=p_record AND query_id=p_query AND retired_at IS NULL;/)
})
test('Privacy viewer requires Admin and fresh MFA in candidate SQL',()=>{
 const viewer=sql.split('CREATE FUNCTION public.mt_privacy_recent()')[1]
 assert.match(viewer,/require_session\(true\)/)
 assert.match(viewer,/username='admin' AND role='admin'/)
 assert.match(viewer,/LIMIT 100/)
})
test('Private route response headers include cache, referrer and framing controls',()=>{
 const proxy=file('proxy.ts')
 for(const header of ['private, no-store','no-referrer','nosniff','DENY','noindex, nofollow, noarchive'])assert.ok(proxy.includes(header))
})
