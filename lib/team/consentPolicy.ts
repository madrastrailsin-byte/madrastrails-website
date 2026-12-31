import type { IdentityProfile } from './identityPolicy'

export function validateConsentEvidence(profile: IdentityProfile, kind: 'primary'|'traveller', purpose: string, authority: string, confirmed: boolean, now = new Date()) {
  if (confirmed !== true || !['visa','travel-booking','tax','visa-and-tax','travel-and-tax'].includes(purpose) || !['adult-self','parent-or-guardian'].includes(authority)) throw Error('Consent evidence required')
  if (kind === 'traveller' && ['tax','visa-and-tax','travel-and-tax'].includes(purpose)) throw Error('Traveller tax profile not permitted')
  if (purpose === 'tax' && (profile.passport || profile.expiry || profile.aadhaarLast4)) throw Error('Only necessary tax identity details may be recorded')
  if (!['tax','visa-and-tax','travel-and-tax'].includes(purpose) && profile.pan) throw Error('PAN is not required for this purpose')
  if (profile.aadhaarLast4) throw Error('Aadhaar collection is disabled pending policy review')
  if (profile.dob) {
    const [y,m,d] = profile.dob.split('-').map(Number)
    const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
    const val = (t:string) => Number(today.find(p=>p.type===t)?.value)
    const age = val('year') - y - ((val('month')<m || (val('month')===m && val('day')<d)) ? 1 : 0)
    if (age < 18 && authority !== 'parent-or-guardian') throw Error('Guardian evidence required')
  }
  return {purpose,authority}
}
