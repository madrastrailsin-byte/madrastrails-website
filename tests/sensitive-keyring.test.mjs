import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { parseKeyring } from '../lib/team/sensitiveKeyring.ts'

const k1 = randomBytes(32).toString('base64url')
const k2 = randomBytes(32).toString('base64url')
const raw = JSON.stringify({ k1, k2 })

test('Valid active encryption key', () => {
  assert.equal(parseKeyring('k1', raw).current.length, 32)
})

test('Missing configuration rejected', () => {
  assert.throws(() => parseKeyring(undefined, undefined))
})

test('Unknown active key rejected', () => {
  assert.throws(() => parseKeyring('k3', raw))
})

test('Malformed keyring rejected', () => {
  assert.throws(() => parseKeyring('k1', 'invalid'))
})

test('Weak encryption key rejected', () => {
  assert.throws(() => parseKeyring('k1', '{"k1":"weak"}'))
})

test('Historical key retained during rotation', () => {
  const keys = parseKeyring('k2', raw)
  assert.equal(keys.active, 'k2')
  assert.equal(keys.resolve('k1').toString('base64url'), k1)
  assert.equal(keys.resolve('unknown'), undefined)
})
