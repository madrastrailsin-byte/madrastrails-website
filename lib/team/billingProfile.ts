import {
  blankRecipient,
  emptyAddress,
  addressText,
  type Profile,
  type Recipient,
} from './recipient'
import { customerBillingRequest } from './customerBillingClient'

export const emptyProfile: Profile = {
  recipient: blankRecipient,
  billing: emptyAddress,
  version: null,
  verified: false,
}

export async function loadProfile(id: string): Promise<Profile> {
  const {
    billing: b,
    version,
    verified,
  } = await customerBillingRequest(id, 'invoice-read')
  if (!b) return emptyProfile
  const billing = {
    line1: b.address_line_1 ?? b.billing_address ?? '',
    line2: b.address_line_2 ?? '',
    city: b.city ?? '',
    state: b.state ?? '',
    pin: b.postal_code ?? '',
    country: b.country ?? 'India',
  }
  if (b.address_line_1 && addressText(billing) !== b.billing_address)
    Object.assign(billing, {
      line1: b.billing_address,
      city: '',
      state: '',
      pin: '',
    })
  const recipient: Recipient = {
    ...blankRecipient,
    registration: b.gstin ? 'registered' : 'unknown',
    ...b.recipient,
    gstin: b.gstin ?? '',
    place: b.place_of_supply ?? '',
  }
  return { billing, recipient, version, verified }
}
export async function saveProfile(
  id: string,
  p: Profile,
  verify = false,
): Promise<Profile> {
  const { version } = await customerBillingRequest(
    id,
    verify ? 'verify' : 'profile',
    { ...p.billing, ...p.recipient, version: p.version },
  )
  return { ...p, version, verified: verify }
}
