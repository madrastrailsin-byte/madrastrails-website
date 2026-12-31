export const MAX_IDENTITY_FILE = 2 * 1024 * 1024
export const identityKinds = ['primary', 'traveller', 'passport', 'pan', 'tcs-declaration'] as const
export type IdentityKind = typeof identityKinds[number]
export const isProfile = (kind: string) => kind === 'primary' || kind === 'traveller'
export type IdentityProfile = {
  name: string; dob: string; passport: string; expiry: string; pan: string; aadhaarLast4: string
}
const fields = ['name','dob','passport','expiry','pan','aadhaarLast4'] as const
function date(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(v + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === v
}
export function validateIdentityProfile(input: unknown, kind: 'primary' | 'traveller'): IdentityProfile {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Invalid profile')
  const x = input as Record<string, unknown>
  if (Object.keys(x).some(k => !fields.includes(k as typeof fields[number])) || fields.some(k => typeof x[k] !== 'string')) throw Error('Invalid profile')
  const p = Object.fromEntries(fields.map(k => [k, (x[k] as string).trim()])) as IdentityProfile
  p.passport = p.passport.toUpperCase(); p.pan = p.pan.toUpperCase()
  if (!p.name || p.name.length > 180 || /[\x00-\x1f\x7f]/.test(p.name)) throw Error('Invalid name')
  if ((p.dob && (!date(p.dob) || p.dob > new Date().toISOString().slice(0,10))) || (p.expiry && !date(p.expiry))) throw Error('Invalid date')
  if (p.passport && !/^[A-Z0-9]{3,20}$/.test(p.passport)) throw Error('Invalid passport')
  if (p.expiry && !p.passport) throw Error('Passport required')
  if (p.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(p.pan)) throw Error('Invalid PAN')
  if (p.aadhaarLast4 && !/^[0-9]{4}$/.test(p.aadhaarLast4)) throw Error('Only last four Aadhaar digits allowed')
  if (kind === 'traveller' && (p.pan || p.aadhaarLast4)) throw Error('Traveller tax ID not collected')
  if (!p.dob && !p.passport && !p.pan && !p.aadhaarLast4) throw Error('No identity detail')
  return p
}
export function maskIdentity(p: IdentityProfile): IdentityProfile {
  const mask = (v: string) => v ? '••••' + (v.length > 4 ? v.slice(-4) : '') : ''
  return {name:p.name, dob:p.dob ? 'On file' : '', passport:mask(p.passport), expiry:p.expiry ? 'On file' : '', pan:mask(p.pan), aadhaarLast4:p.aadhaarLast4 ? '••••' + p.aadhaarLast4 : ''}
}
export function identityFileMime(bytes: Uint8Array): string {
  if (bytes.length < 12 || bytes.length > MAX_IDENTITY_FILE) throw Error('Unsupported file size')
  const starts = (...prefix:number[]) => prefix.every((v,i) => bytes[i] === v)
  if (starts(37,80,68,70,45)) return 'application/pdf'
  if (starts(255,216,255) && bytes[bytes.length-2]===255 && bytes[bytes.length-1]===217) return 'image/jpeg'
  if (starts(137,80,78,71,13,10,26,10)) return 'image/png'
  throw Error('Unsupported file signature')
}
export function identityAccess(role: 'admin'|'staff', owner: boolean, fresh: boolean, action: 'list'|'masked'|'create'|'reveal'|'download', clean=false) {
  if (role !== 'admin' && !owner) return false
  if (action === 'list' || action === 'masked') return true
  if (action === 'create') return fresh
  return role === 'admin' && fresh && (action !== 'download' || clean)
}
