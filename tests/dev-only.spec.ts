import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Auth } from '../src/auth'
import { config } from '../src/network'
import type { Store } from '../src/types'

const DEV = 'runtime:4d5561f6-20e4-4193-9321-ccd149cb2cdf'
function memory(): Store {
  const rows = new Map<string, unknown>()
  return {
    get: async <T>(key: string, fallback: T) => (rows.has(key) ? (rows.get(key) as T) : fallback),
    set: async (key, value) => void rows.set(key, value),
  }
}

test('a fresh install can only reach the dev environment', async () => {
  const settings = config({})
  const auth = new Auth(memory(), memory(), () => settings)
  await auth.init()
  const actor = auth.authenticate('Bearer ' + auth.copy(), 'http://127.0.0.1:' + settings.port)
  assert.ok(actor)
  assert.deepEqual(actor.scopes, ['read', 'dispatch'])
  assert.equal(actor.allowed(DEV, 'github:ohmco/signal-atlas'), true)
  for (const host of ['local', 'ssh:ssh-1798255931266-l7c2rr', 'runtime:other', 'runtime:local'])
    assert.equal(actor.allowed(host, 'github:ohmco/signal-atlas'), false, host)
})

test('saving panel settings keeps the dev-only restriction', () => {
  const current = config({})
  const { hosts, projects, ...form } = current
  assert.equal(config({ ...current, ...form, policy: 'full', parallelism: 2 }).hosts, DEV)
})

test('the listener binds to loopback only', () => {
  const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8')
  assert.deepEqual(source.match(/\.listen\(\{ host: '[^']*'/g), [".listen({ host: '127.0.0.1'"])
})
