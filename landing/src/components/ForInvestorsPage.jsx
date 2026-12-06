import { PageContent, PageTitle } from './OneCraftPage'

export function ForInvestorsPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Investor overview" title="Turn AI into financial action.">
        OneCraft is a consumer and infrastructure product that helps users analyze opportunities, prepare on-chain actions, and execute safely without handing agents direct control over keys or funds.
      </PageTitle>

      <div className="detail-panel-stack">
        <section className="detail-panel">
          <p className="app-eyebrow">Business model</p>
          <h2>Revenue comes from swaps and DeFi activity.</h2>
          <p>OneCraft earns commissions on swaps, yield routing, and other DeFi actions executed through the product. Revenue scales with real user activity.</p>
          <p>Wallets such as Phantom use a commission-based model. Commissions are turned off during the OneCraft beta to reduce friction and learn how users use the product.</p>
        </section>

        <section className="detail-panel">
          <p className="app-eyebrow">Why now</p>
          <h2>Connect financial analysis to execution.</h2>
          <p>AI can recommend and wallets can execute. Retail users still move between protocols, rates, routes, wallets, and security settings to act on their decisions.</p>
          <p>As AI becomes an interface for more complex workflows, OneCraft gives agents execution context while keeping signing and wallet approvals under the user’s control.</p>
        </section>

        <section className="detail-panel">
          <p className="app-eyebrow">Agent infrastructure</p>
          <h2>One wallet across supported agents.</h2>
          <p>Users can install the wallet without an account or API key and can ask their agent to set it up for them. OneCraft works across supported networks and was built around OpenClaw from the ground up.</p>
        </section>

        <section className="detail-panel">
          <p className="app-eyebrow">Available in beta</p>
          <h2>Explore wallet and market tools.</h2>
          <p>OneCraft supports on-chain finance workflows, including access to tokenized assets such as stocks, gold, and oil.</p>
          <p><a href="/how-to-use">Open the agent setup guide</a></p>
        </section>
      </div>
    </PageContent>
  )
}
