import { PageContent, PageTitle } from './OneCraftPage'

const USER_STEPS = [
  {
    num: '01',
    title: 'Review before you connect',
    text: 'A connector shows its publisher, endpoint, permissions and tools before it can be enabled. You choose what becomes available to your agent.',
  },
  {
    num: '02',
    title: 'Keep it local',
    text: 'The wallet stores a versioned manifest on your machine. It does not install third-party code, expose your keys, or give a connector permission to sign.',
  },
  {
    num: '03',
    title: 'Use only what you need',
    text: 'Turn a connector on when its data is useful and switch it off when it is not. Its read-only tools appear in your agent after a restart.',
  },
]

export function ConnectorsPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Connectors · Read-only beta" title="Give your agent the tools it needs.">
        Add optional crypto, DeFi, and agent-service tools to OneCraft. Each connector is opt-in, local to your setup, and easy to remove.
      </PageTitle>

      <div className="detail-panel-stack">
        <section className="detail-panel" aria-labelledby="cp-steps-title">
          <p className="app-eyebrow">For wallet users</p>
          <h2 id="cp-steps-title">Your wallet stays yours.</h2>
          <p>Connectors read data and cannot sign transactions. External results stay marked as untrusted data.</p>

          <ol className="detail-step-list">
            {USER_STEPS.map(({ num, title, text }) => (
              <li className="detail-feature" key={num}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="detail-panel" aria-labelledby="cp-install-title">
          <h2 id="cp-install-title">Inspect. Enable. Use.</h2>
          <p>Review the connector manifest before enabling it in your wallet.</p>
          <pre className="detail-code">{`wallet connectors inspect ./connector.json
wallet connectors install ./connector.json --enable --yes
wallet connectors tools`}</pre>
        </section>

        <section className="detail-panel" aria-labelledby="cp-developers-title">
          <p className="app-eyebrow">For developers</p>
          <h2 id="cp-developers-title">Build once. Connect everywhere.</h2>
          <p>
            Host a public HTTPS read endpoint, describe it with a versioned manifest, and define strict input and output schemas.
            Users opt in through the wallet CLI. Supported agents discover enabled tools after a restart.
          </p>
        </section>
      </div>
    </PageContent>
  )
}
