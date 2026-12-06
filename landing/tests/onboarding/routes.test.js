import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'

import { PRERENDER_PATHS, resolveRoute } from '../../src/routes.js'

describe('onboarding route', () => {
  it('resolves and prerenders /onboard', () => {
    assert.deepEqual(resolveRoute({ pathname: '/onboard', hash: '' }), {
      page: 'onboard',
      path: '/onboard',
    })
    assert.equal(PRERENDER_PATHS.includes('/onboard'), true)
  })
})

it('serves every prerendered page at its canonical path on Vercel', async () => {
  const config = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8'))
  const rewrites = new Map(config.rewrites.map(({ source, destination }) => [source, destination]))

  for (const path of PRERENDER_PATHS) {
    if (path !== '/') assert.equal(rewrites.get(path), `${path}/`, path)
  }
})
