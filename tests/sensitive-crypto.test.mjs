import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import {
  encryptSensitive,
  decryptSensitive
} from '../lib/team/sensitiveCrypto.server.ts'

const key = randomBytes(32)
const scope = ['customers', 'synthetic-001', 'passport']
const resolve = id => id === 'k1' ? key : undefined
const value = 'SYNTHETIC-123456'

test('Encryption and decryption', () => {
  const encrypted = encryptSensitive(value, scope, 'k1', key)
  assert.equal(decryptSensitive(encrypted, scope, resolve), value)
  assert.ok(!encrypted.includes(value))
})

test('Randomized ciphertext', () => {
  assert.notEqual(
    encryptSensitive(value, scope, 'k1', key),
    encryptSensitive(value, scope, 'k1', key)
  )
})

test('Incorrect key rejected', () => {
  const encrypted = encryptSensitive(value, scope, 'k1', key)
  assert.throws(() => decryptSensitive(
    encrypted, scope, () => randomBytes(32)
  ))
})

test('Cross-customer ciphertext rejected', () => {
  const encrypted = encryptSensitive(value, scope, 'k1', key)
  assert.throws(() => decryptSensitive(
    encrypted, ['customers', 'synthetic-002', 'passport'], resolve
  ))
})

test('Tampered ciphertext rejected', () => {
  const parts = encryptSensitive(value, scope, 'k1', key).split('.')
  parts[4] = (parts[4][0] === 'A' ? 'B' : 'A') + parts[4].slice(1)
  assert.throws(() => decryptSensitive(parts.join('.'), scope, resolve))
})

test('Key rotation preserves decryptability', () => {
  const nextKey = randomBytes(32)
  const keys = { k1: key, k2: nextKey }
  for (const id of ['k1', 'k2']) {
    const encrypted = encryptSensitive(value, scope, id, keys[id])
    assert.equal(decryptSensitive(encrypted, scope, k => keys[k]), value)
  }
})
