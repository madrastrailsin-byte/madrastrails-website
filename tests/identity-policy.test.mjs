import test from 'node:test'
import assert from 'node:assert/strict'
import {identityAccess,identityFileMime,validateIdentityProfile,maskIdentity,MAX_IDENTITY_FILE} from '../lib/team/identityPolicy.ts'
import {encryptSensitive,decryptSensitive} from '../lib/team/sensitiveCrypto.server.ts'
import {randomBytes} from 'node:crypto'
const sample={name:'Synthetic traveller',dob:'1990-01-01',passport:'A1234567',expiry:'2030-01-01',pan:'ABCDE1234F',aadhaarLast4:'1234'}
test('Staff cannot view another customer or reveal or download raw identity',()=>{
 for(const action of ['list','masked','create','reveal','download']) assert.equal(identityAccess('staff',false,true,action,true),false)
 assert.equal(identityAccess('staff',true,true,'reveal'),false)
 assert.equal(identityAccess('staff',true,true,'download',true),false)
 assert.equal(identityAccess('staff',true,true,'masked'),true)
})
test('Fresh MFA required for identity write and admin raw access; quarantine denies download',()=>{
 for(const action of ['create','reveal','download'])assert.equal(identityAccess('admin',true,false,action,true),false)
 assert.equal(identityAccess('staff',true,false,'create'),false)
 assert.equal(identityAccess('admin',false,true,'download',false),false)
 assert.equal(identityAccess('admin',false,true,'download',true),true)
})
test('Reject full Aadhaar, unexpected fields, invalid date and traveller tax data',()=>{
 for(const patch of [{aadhaarLast4:'123456789012'},{aadhaar:'123456789012'},{dob:'2020-02-30'},{dob:'2999-01-01'},{pan:'bad'}])assert.throws(()=>validateIdentityProfile({...sample,...patch},'primary'))
 assert.throws(()=>validateIdentityProfile(sample,'traveller'))
})
test('Masked profiles never expose complete passport, PAN or DOB',()=>{
 const p=maskIdentity(validateIdentityProfile(sample,'primary'))
 assert.notEqual(p.passport,sample.passport);assert.notEqual(p.pan,sample.pan);assert.notEqual(p.dob,sample.dob)
 assert.equal(p.aadhaarLast4,'••••1234');assert.equal(p.passport,'••••4567')
 assert.equal(maskIdentity({...sample,passport:'ABC'}).passport,'••••')
})
test('File signature and size prefilters reject executable and oversized data',()=>{
 assert.equal(identityFileMime(Buffer.from('%PDF-1.7\nSYNTHETIC')),'application/pdf')
 assert.throws(()=>identityFileMime(Buffer.from('MZ synthetic executable')))
 assert.throws(()=>identityFileMime(Buffer.alloc(MAX_IDENTITY_FILE+1)))
 assert.throws(()=>identityFileMime(Buffer.alloc(5)))
})
test('Document ciphertext is bound to its enquiry, record and document kind',()=>{
 const key=randomBytes(32),scope=['identity_records','test-record','test-query:passport']
 const cipher=encryptSensitive('synthetic-document',scope,'test',key)
 assert.equal(decryptSensitive(cipher,scope,()=>key),'synthetic-document')
 for(const other of [['identity_records','other','test-query:passport'],['identity_records','test-record','other:passport'],['identity_records','test-record','test-query:pan']])assert.throws(()=>decryptSensitive(cipher,other,()=>key))
})
