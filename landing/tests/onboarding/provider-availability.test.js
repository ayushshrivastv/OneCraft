import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

const handlerUrl = new URL('../../api/onboarding/providers.js', import.meta.url).href

function invokeProviderDiscovery(method, credentials = {}) {
  const env = { ...process.env }
  for (const key of ['DATABASE_URL', 'POSTGRES_URL', 'BETTER_AUTH_SECRET', 'BETTER_AUTH_URL',
    'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'X_CLIENT_ID', 'X_CLIENT_SECRET']) {
    delete env[key]
  }
  Object.assign(env, credentials)
  const script = `
    import handler from ${JSON.stringify(handlerUrl)}
    const response = {
      headers: {},
      setHeader(name, value) { this.headers[name.toLowerCase()] = value },
      status(code) { this.statusCode = code; return this },
      json(body) { this.body = body; return this },
    }
    handler({ method: ${JSON.stringify(method)} }, response)
    console.log(JSON.stringify(response))
  `
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], { env, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('provider discovery starts without database, session, or OAuth credentials', () => {
  const result = invokeProviderDiscovery('GET')
  assert.equal(result.statusCode, 200)
  assert.deepEqual(result.body, { ok: true, providers: [] })
})

test('a partially configured provider is omitted from discovery', () => {
  const result = invokeProviderDiscovery('GET', { GITHUB_CLIENT_ID: 'fixture-id' })
  assert.deepEqual(result.body, { ok: true, providers: [] })
})

test('provider discovery rejects writes without trying to initialize auth', () => {
  const result = invokeProviderDiscovery('POST')
  assert.equal(result.statusCode, 405)
  assert.equal(result.headers.allow, 'GET')
})
