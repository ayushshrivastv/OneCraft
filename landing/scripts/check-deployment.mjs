import assert from 'node:assert/strict'
import { INSTALL_COMMAND } from '../src/utils/installCommand.js'

const origin = new URL(process.argv[2] ?? 'https://onecraftwallet.vercel.app').origin

async function fetchPage(path, accept) {
  const response = await fetch(new URL(path, origin), {
    headers: { accept },
    signal: AbortSignal.timeout(15_000),
  })
  assert.equal(response.status, 200, `${path} returned ${response.status}`)
  assert.equal(new URL(response.url).origin, origin, `${path} left the deployment`)
  return response
}

const home = await fetchPage('/', 'text/html')
const homepage = await home.text()
assert.match(homepage, /<title>OneCraft Wallet \| Hedera Treasury Guard<\/title>/)

assert.match(homepage, /Treasury Guard monitors HBAR reserves and prepares SaucerSwap/)
assert.doesNotMatch(homepage, /agentlayer|agent-layer/i)

const markdown = await fetchPage('/', 'text/markdown')
assert.match(markdown.headers.get('content-type') ?? '', /^text\/markdown/)
assert.ok((await markdown.text()).includes(INSTALL_COMMAND), 'Homepage advertises the wrong npm install command')

const guide = await fetchPage('/how-to-use', 'text/html')
const setup = await guide.text()
assert.match(setup, /Set your HBAR reserve/)
assert.match(setup, /treasury-guard\.mjs quote --spend-units 1000000/)
assert.match(setup, /treasury-guard\.mjs status PLAN_ID --live/)
assert.doesNotMatch(setup, /agentlayer|agent-layer/i)
console.log(`Verified the OneCraft homepage, install command, and setup guide at ${origin}.`)
