import { z } from 'zod'
export const stateCodes: Record<string, string> = {
  'Jammu and Kashmir': '01',
  'Himachal Pradesh': '02',
  Punjab: '03',
  Chandigarh: '04',
  Uttarakhand: '05',
  Haryana: '06',
  Delhi: '07',
  Rajasthan: '08',
  'Uttar Pradesh': '09',
  Bihar: '10',
  Sikkim: '11',
  'Arunachal Pradesh': '12',
  Nagaland: '13',
  Manipur: '14',
  Mizoram: '15',
  Tripura: '16',
  Meghalaya: '17',
  Assam: '18',
  'West Bengal': '19',
  Jharkhand: '20',
  Odisha: '21',
  Chhattisgarh: '22',
  'Madhya Pradesh': '23',
  Gujarat: '24',
  'Dadra and Nagar Haveli and Daman and Diu': '26',
  Maharashtra: '27',
  Karnataka: '29',
  Goa: '30',
  Lakshadweep: '31',
  Kerala: '32',
  'Tamil Nadu': '33',
  Puducherry: '34',
  'Andaman and Nicobar Islands': '35',
  Telangana: '36',
  'Andhra Pradesh': '37',
  Ladakh: '38',
}

export const blankRecipient = {
  type: 'individual',
  name: '',
  registration: 'unknown',
  gstin: '',
  pan: '',
  district: '',
  contact: '',
  email: '',
  reference: '',
  place: '',
}
export type Recipient = typeof blankRecipient
export type Address = {
  line1: string
  line2: string
  city: string
  state: string
  pin: string
  country: string
}
export type Profile = {
  recipient: Recipient
  billing: Address
  version: string | null
  verified: boolean
}
export const emptyAddress: Address = {
  line1: '',
  line2: '',
  city: '',
  state: '',
  pin: '',
  country: 'India',
}
export function addressText(b: Address) {
  // Legacy combined addresses may already contain the retained second line.
  const lines = b.line1.split(',').map(part => part.trim())
  const second = lines.includes(b.line2.trim()) ? '' : b.line2
  return [b.line1, second, b.city, b.state, b.pin, b.country]
    .map((v) => v.trim())
    .filter(Boolean)
    .join(', ')
}
export function stateCode(state: string) {
  return Object.hasOwn(stateCodes, state) ? stateCodes[state] : ''
}
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export function validGstin(id: string) {
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(id)) return false
  let sum = 0
  for (let i = 0; i < 14; i++) {
    const n = alphabet.indexOf(id[i]) * ((i % 2) + 1)
    sum += Math.floor(n / 36) + (n % 36)
  }
  return alphabet[(36 - (sum % 36)) % 36] === id[14]
}
const text = (max: number) => z.string().trim().max(max)
const required = (max: number) =>
  text(max).min(1, 'Complete the recipient name and registered address.')
export const recipientSchema = z
  .object({
    type: z.enum(['individual', 'company']),
    name: required(200),
    registration: z.enum(['registered', 'unregistered', 'unknown']),
    gstin: text(15).toUpperCase(),
    pan: text(10).toUpperCase(),
    district: text(150),
    contact: text(160),
    email: text(254).email().or(z.literal('')),
    reference: text(160),
    place: text(150),
    line1: required(1000),
    line2: text(200),
    city: required(150),
    state: required(150),
    pin: text(6).regex(/^[1-9]\d{5}$/, 'Check the six-digit PIN.'),
    country: z.literal('India'),
    version: z.string().uuid().nullable(),
  })
  .strict()
  .superRefine((v, ctx) => {
    const issue = (key: keyof typeof v, message: string) => ctx.addIssue({ code: 'custom', path: [key], message })
    if (!stateCode(v.state)) issue('state', 'Select a valid Indian billing state.')
    if (v.registration === 'unknown')
      issue('registration', 'Select GST registration status.')

    if (!Object.entries(stateCodes).some(
      ([state, code]) => v.place === `${state} (${code})`
    ))
      issue('place', 'Select Place of Supply and State Code.')

    if (addressText(v).length > 1500) issue('line1', 'Shorten the registered address.')
    if (!v.district)
      issue('district', 'Enter the registered district.')
    if (v.pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(v.pan))
      issue('pan', 'Enter a valid 10-character PAN.')
    if (v.registration === 'registered') {
      if (!validGstin(v.gstin))
        issue('gstin', 'Check the GSTIN structure and check digit.')
      if (!v.gstin.startsWith(stateCode(v.state)))
        issue('gstin', 'GSTIN state code must match the billing state.')
      if (v.pan && v.gstin.slice(2, 12) !== v.pan)
        issue('pan', 'Business PAN does not match GSTIN.')
    } else if (v.gstin)
      issue('gstin', 'Confirm the registration status or remove the GSTIN.')
  })
export const verifiedSchema = recipientSchema.refine(
  (v) => v.registration !== 'unknown' && !!v.place,
  'Confirm GST registration status and place of supply before review.',
)
export function billTo(p: Profile) {
  if (!p.version) return null
  const result = verifiedSchema.safeParse({
    ...p.billing,
    ...p.recipient,
    version: p.version,
  })
  if (!result.success) return null
  const v = result.data
  return {
    name: v.name,
    address: [
      addressText(v),
      v.district && v.district !== v.city ? 'District ' + v.district : '',
      'State code ' + stateCode(v.state),
    ]
      .filter(Boolean)
      .join(' · '),
    gstin: v.gstin,
    pan: v.pan,
    place: v.place,
    reference: v.reference,
    version: p.version,
  }
}
export const payerTypes = {
  individual: 'Individual',
  company: 'Company / Business',
  third_party: 'Third party',
}
export function payerLabel(name: string, type?: string | null) {
  return type && Object.hasOwn(payerTypes, type)
    ? name + ' · ' + payerTypes[type as keyof typeof payerTypes]
    : name
}
