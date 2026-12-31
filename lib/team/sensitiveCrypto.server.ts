import {
  createCipheriv,
  createDecipheriv,
  randomBytes
} from 'node:crypto'

type Scope = readonly [string, string, string]

function aad(scope: Scope, keyId: string) {
  return Buffer.from(JSON.stringify([
    'MadrasTrails CRM', 'v1', keyId, ...scope
  ]))
}

function validKey(key: Buffer, id: string) {
  if (key.length !== 32 || !/^[a-zA-Z0-9_-]{1,64}$/.test(id))
    throw new Error('Invalid encryption configuration')
}

function decode(value: string) {
  const bytes = Buffer.from(value, 'base64url')
  if (bytes.toString('base64url') !== value)
    throw new Error('Invalid ciphertext')
  return bytes
}

export function encryptSensitive(
  value: string,
  scope: Scope,
  keyId: string,
  key: Buffer
) {
  validKey(key, keyId)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv, {
    authTagLength: 16
  })
  cipher.setAAD(aad(scope, keyId))

  const encrypted = Buffer.concat([
    cipher.update(value, 'utf8'), cipher.final()
  ])

  return [
    'v1', keyId, iv.toString('base64url'),
    encrypted.toString('base64url'),
    cipher.getAuthTag().toString('base64url')
  ].join('.')
}

export function decryptSensitive(
  value: string,
  scope: Scope,
  resolveKey: (id: string) => Buffer | undefined
) {
  try {
    const parts = value.split('.')
    if (parts.length !== 5 || parts[0] !== 'v1')
      throw new Error()

    const [, keyId, nonce, encrypted, tag] = parts
    const key = resolveKey(keyId)
    if (!key) throw new Error()
    validKey(key, keyId)

    const iv = decode(nonce)
    const authTag = decode(tag)
    if (iv.length !== 12 || authTag.length !== 16)
      throw new Error()

    const cipher = createDecipheriv('aes-256-gcm', key, iv, {
      authTagLength: 16
    })
    cipher.setAAD(aad(scope, keyId))
    cipher.setAuthTag(authTag)

    return Buffer.concat([
      cipher.update(decode(encrypted)),
      cipher.final()
    ]).toString('utf8')
  } catch {
    throw new Error('Unable to decrypt protected data')
  }
}
