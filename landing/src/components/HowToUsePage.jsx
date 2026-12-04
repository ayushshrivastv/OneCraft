import { HEDERA_QUOTE_COMMAND, INSTALL_COMMAND, TREASURY_COMMAND, WALLET_COMMAND } from '../utils/installCommand'
import { PageContent, PageTitle } from './OneCraftPage'

export function HowToUsePage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Setup guide" title="Set up your Hedera treasury.">
        Set an HBAR reserve, review a SaucerSwap quote, and approve each top-up from your terminal.
      </PageTitle>

      <div className="detail-panel-stack">
        <section className="detail-panel" aria-labelledby="treasury-install-title">
          <h2 id="treasury-install-title">Install Treasury Guard</h2>
          <p>Use Node.js 22 or later and npm. Get the OneCraft checkout and request a read-only SaucerSwap quote for one SAUCE.</p>
          <pre className="detail-code">{`git clone https://github.com/ayushshrivastv/OneCraft.git
cd OneCraft/hedera-treasury
npm ci --ignore-scripts
${HEDERA_QUOTE_COMMAND}`}</pre>
        </section>

        <section className="detail-panel" aria-labelledby="treasury-policy-title">
          <h2 id="treasury-policy-title" tabIndex={-1}>Set your HBAR reserve</h2>
          <p>Use a Hedera testnet account with HBAR for fees, an associated SAUCE balance, and an allowance to the SaucerSwap V1 router.</p>
          <pre className="detail-code">cp examples/treasury-policy.example.json ./treasury-policy.json</pre>
          <p>Set your account ID, reserve target, maximum SAUCE spend, minimum HBAR output, fee cap, and slippage. Then check the reserve against the policy.</p>
          <pre className="detail-code">{`${TREASURY_COMMAND} preview --policy ./treasury-policy.json`}</pre>
        </section>

        <section className="detail-panel" aria-labelledby="treasury-approval-title">
          <h2 id="treasury-approval-title">Review, sign, and reconcile</h2>
          <p>Prepare an eligible top-up and replace <code>PLAN_ID</code> with the returned ID. Review and sign the plan locally. Check its consensus result on the Hedera Mirror Node and follow its HashScan link.</p>
          <pre className="detail-code">{`${TREASURY_COMMAND} prepare --policy ./treasury-policy.json
${TREASURY_COMMAND} execute PLAN_ID --policy ./treasury-policy.json
${TREASURY_COMMAND} status PLAN_ID --live`}</pre>
          <p>Set an audit topic in your policy to record confirmed top-ups with Hedera Consensus Service.</p>
        </section>

        <section className="detail-panel" aria-labelledby="local-wallet-title">
          <h2 id="local-wallet-title">Install the OneCraft wallet</h2>
          <p>Run this command in a terminal with Node.js 24, npm, and Python 3.10 or later with venv support.</p>
          <pre className="detail-code">{INSTALL_COMMAND}</pre>
          <p>Restart Codex, Cursor, Claude Code, OpenClaw, or Hermes to load the wallet tools.</p>
        </section>

        <section className="detail-panel" aria-labelledby="finance-mcp-title">
          <h2 id="finance-mcp-title">Connect a local MCP client</h2>
          <p>Generate a configuration for a client that supports MCP over stdio.</p>
          <pre className="detail-code">{WALLET_COMMAND} mcp config</pre>
          <p><a href="/mcp">Explore the finance MCP</a></p>
        </section>
      </div>
    </PageContent>
  )
}
