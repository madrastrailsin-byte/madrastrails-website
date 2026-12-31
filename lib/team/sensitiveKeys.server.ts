import 'server-only'

import { parseKeyring } from './sensitiveKeyring'
import {
  encryptSensitive,
  decryptSensitive
} from './sensitiveCrypto.server'

type Scope = Parameters<typeof encryptSensitive>[1]

function keyring() {
  return parseKeyring(
    process.env.MT_ENCRYPTION_ACTIVE_KEY,
    process.env.MT_ENCRYPTION_KEYRING
  )
}

export function protectCustomerData(value: string, scope: Scope) {
  const keys = keyring()
  return encryptSensitive(value, scope, keys.active, keys.current)
}

export function revealCustomerData(value: string, scope: Scope) {
  return decryptSensitive(value, scope, keyring().resolve)
}
