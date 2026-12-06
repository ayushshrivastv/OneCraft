import { HEDERA_QUOTE_COMMAND, INSTALL_COMMAND, WALLET_COMMAND } from '../utils/installCommand'
import { PageContent, PageTitle } from './OneCraftPage'

export function HowToUsePage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Setup guide" title="Connect your agent to OneCraft.">
        Install the local wallet, set your Hedera treasury policy, and prepare a top-up with Treasury Guard.
      </PageTitle>

      <div className="detail-panel-stack">
        <section className="detail-panel" aria-labelledby="local-wallet-title">
          <h2 id="local-wallet-title">Install the local wallet</h2>
          <p>Run this command in a terminal with Node.js 24, npm, and Python 3.10 or later with venv support.</p>
          <pre className="detail-code">{INSTALL_COMMAND}</pre>
          <p>Restart Codex, Cursor, Claude Code, OpenClaw, or Hermes to load the wallet tools.</p>
        </section>

        <section className="detail-panel" aria-labelledby="treasury-policy-title">
          <h2 id="treasury-policy-title" tabIndex={-1}>Set your HBAR reserve</h2>
          <p>Use a Hedera Testnet account with HBAR for fees, an associated SAUCE balance, and a capped allowance to the SaucerSwap V1 router.</p>
          <p>Set your reserve target, maximum SAUCE spend, minimum HBAR output, fee cap, and slippage in your treasury policy. Start with a quote for one SAUCE, then check your reserve against the policy.</p>
          <pre className="detail-code">{`${HEDERA_QUOTE_COMMAND}
${WALLET_COMMAND} hedera-treasury preview --policy ./treasury-policy.json`}</pre>
          <p><a href="/skill.md">Read the Treasury Guard setup instructions</a></p>
        </section>

        <section className="detail-panel" aria-labelledby="treasury-approval-title">
          <h2 id="treasury-approval-title">Review, sign, and reconcile</h2>
          <p>When the reserve qualifies for a top-up, prepare the trade and review the returned plan. Follow the setup instructions to install the signing SDK. Approve the swap in your terminal and use its HashScan link to reconcile the result.</p>
          <pre className="detail-code">{`${WALLET_COMMAND} hedera-treasury prepare --policy ./treasury-policy.json
${WALLET_COMMAND} hedera-treasury status PLAN_ID`}</pre>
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
