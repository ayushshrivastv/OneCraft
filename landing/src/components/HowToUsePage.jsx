import { INSTALL_COMMAND } from '../utils/installCommand'
import { PageContent, PageTitle } from './OneCraftPage'

export function HowToUsePage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Setup guide" title="Connect your agent to OneCraft.">
        Install the wallet locally and connect the agent apps you already use. Keys and signing stay on your machine.
      </PageTitle>

      <div className="detail-panel-stack">
        <section className="detail-panel" aria-labelledby="local-wallet-title">
          <h2 id="local-wallet-title">Install the local wallet</h2>
          <p>Run this command in a terminal with Node.js 24, npm, and Python 3.</p>
          <pre className="detail-code">{INSTALL_COMMAND}</pre>
          <p>Restart Codex, Cursor, Claude Code, OpenClaw, or Hermes to load the wallet tools.</p>
        </section>

        <section className="detail-panel" aria-labelledby="finance-mcp-title">
          <h2 id="finance-mcp-title">Optional finance MCP</h2>
          <p>Connect the public beta endpoint to a compatible client for read-only market and on-chain data.</p>
          <details className="detail-disclosure">
            <summary>MCP configuration</summary>
            <pre className="detail-code">{`{
  "mcpServers": {
    "AgentLayer": {
      "url": "https://agent-layer-production-852f.up.railway.app/mcp"
    }
  }
}`}</pre>
            <p>Paste the URL in Cursor or Windsurf’s MCP settings, or add the block under MCP servers in Claude Code.</p>
          </details>
          <p><a href="/mcp">Explore the finance MCP</a></p>
        </section>
      </div>
    </PageContent>
  )
}
