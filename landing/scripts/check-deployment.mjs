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
assert.match(await home.text(), /<title>OneCraft Wallet for AI Agents<\/title>/)

const markdown = await fetchPage('/', 'text/markdown')
assert.match(markdown.headers.get('content-type') ?? '', /^text\/markdown/)
assert.ok((await markdown.text()).includes(INSTALL_COMMAND), 'Homepage advertises the wrong npm install command')

const guide = await fetchPage('/how-to-use', 'text/html')
assert.match(await guide.text(), /OneCraft/)
console.log(`Verified the OneCraft homepage, install command, and setup guide at ${origin}.`)
