import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateConsentEvidence as validate} from '../lib/team/consentPolicy.ts'
const p = {name:'Fixture',dob:'2015-01-01',passport:'X1234567',expiry:'',pan:'',aadhaarLast4:''}
const now=new Date('2026-12-15T00:00:00Z')
test('evidence required and minor cannot self-attest',()=>{
 assert.throws(()=>validate(p,'traveller','visa','adult-self',true,now))
 assert.throws(()=>validate(p,'traveller','visa','parent-or-guardian',false,now))
 assert.deepEqual(validate(p,'traveller','visa','parent-or-guardian',true,now),{purpose:'visa',authority:'parent-or-guardian'})
})
test('purpose minimization and Aadhaar collection disabled',()=>{
 assert.throws(()=>validate({...p,aadhaarLast4:'1234'},'primary','visa','parent-or-guardian',true,now))
 assert.throws(()=>validate({...p,pan:'AAAAA1234A'},'primary','visa','parent-or-guardian',true,now))
 assert.throws(()=>validate(p,'primary','tax','parent-or-guardian',true,now))
 assert.throws(()=>validate({...p,passport:''},'traveller','tax','parent-or-guardian',true,now))
})
