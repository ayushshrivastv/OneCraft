import { ArrowDown, ArrowRight } from 'lucide-react'
import { AppIcon, InstallButton } from './OneCraftLayout'

const facts = [
  { label: 'Treasury network', value: 'Hedera' },
  { label: 'Reserve asset', value: 'HBAR' },
  { label: 'Swap venue', value: 'SaucerSwap' },
  { label: 'Install', value: 'npx' },
]

const demos = [
  {
    id: 'base-swap',
    title: 'Swap USDC for ETH',
    description: 'OneCraft executes a USDC-to-ETH swap in Claude Code and returns a BaseScan transaction link.',
    src: '/demos/base-swap.mp4',
  },
  {
    id: 'x402-domain-registration',
    title: 'Register a domain with x402',
    description: 'The agent previews the cost and fee for OneCraft.base.eth, then reports the confirmed registration after approval.',
    src: '/demos/x402-domain-registration.mp4',
  },
]

const flow = [
  { title: 'Install and connect your agent', description: 'Run the npx installer and restart Codex, Cursor, Claude Code, OpenClaw, or Hermes.', href: '#install' },
  { title: 'Set your HBAR reserve', description: 'Choose your Hedera account, reserve target, and spending limits. Treasury Guard reports a hold when your reserve meets its target.', href: '/how-to-use#treasury-policy-title' },
  { title: 'Review a SaucerSwap top-up', description: 'When the reserve runs low, Treasury Guard checks the balance and allowance before preparing a SAUCE-to-HBAR quote. Approve it locally and verify the result in HashScan.', href: '/wallet#page-intro' },
]

export function OneCraftHome({ onInstallClick }) {
  return (
    <>
      <main className="app-detail-main" id="main-content" tabIndex={-1}>
        <section className="app-hero" aria-labelledby="app-title">
          <AppIcon />
          <div className="app-hero__identity">
            <div>
              <p className="app-eyebrow">Hedera treasury for AI agents</p>
              <h1 id="app-title">OneCraft</h1>
              <p>Treasury Guard helps agents monitor HBAR reserves and prepare SaucerSwap top-ups for your approval.</p>
            </div>
            <InstallButton className="pill-button" onClick={onInstallClick} />
          </div>
          <a className="pill-button pill-button--outline app-hero__explore" href="#screens">
            Explore OneCraft <ArrowDown size={18} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </section>

        <aside className="app-facts" aria-label="OneCraft details">
          <dl>
            {facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </aside>

        <section className="app-introduction" id="about" tabIndex={-1} aria-label="About OneCraft">
          <p>Your agent checks Hedera balances, tracks your HBAR reserve, and prepares a top-up when the account runs low. You set the policy and approve each swap on your own machine.</p>
        </section>

        <section className="terminal-demos" id="screens" tabIndex={-1} aria-labelledby="screens-title">
          <div className="section-heading">
            <p className="app-eyebrow">Base demos</p>
            <h2 id="screens-title">OneCraft in the terminal.</h2>
          </div>
          <div className="terminal-demos__grid">
            {demos.map(({ id, title, description, src }) => (
              <figure className="terminal-demo" key={id}>
                <video
                  className="terminal-demo__video"
                  src={src}
                  autoPlay
                  loop
                  muted
                  controls
                  playsInline
                  preload="metadata"
                  aria-labelledby={`${id}-title`}
                  aria-describedby={`${id}-description`}
                >
                  <a href={src}>Watch {title.toLowerCase()}</a>
                </video>
                <figcaption>
                  <h3 id={`${id}-title`}>{title}</h3>
                  <p id={`${id}-description`}>{description}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="connected-flow" id="flow" tabIndex={-1} aria-labelledby="flow-title">
          <div className="section-heading">
            <p className="app-eyebrow">How it works</p>
            <h2 id="flow-title">From reserve policy to settlement.</h2>
          </div>
          <ol className="connected-flow__list">
            {flow.map(({ title, description, href }, index) => (
              <li key={title}>
                <a href={href}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                  <ArrowRight size={22} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section className="preview-note" aria-labelledby="preview-note-title">
          <p className="app-eyebrow">Local signing</p>
          <div>
            <h2 id="preview-note-title">You approve every trade.</h2>
            <p>The agent can prepare and track a trade. Treasury Guard checks the quote and policy again before you sign in your own terminal. You can optionally record the confirmed result with Hedera Consensus Service.</p>
          </div>
        </section>
      </main>

      <section className="install-section" id="install" tabIndex={-1} aria-labelledby="install-title">
        <div className="closing-install-card">
          <AppIcon />
          <p className="closing-install-card__eyebrow">OneCraft Wallet</p>
          <h2 id="install-title">Set up your Hedera treasury.</h2>
          <p>Install OneCraft locally and connect the agents you already use.</p>
          <InstallButton className="pill-button" onClick={onInstallClick} />
          <span>Node.js 24 · npm · Python 3.10+</span>
        </div>
      </section>
    </>
  )
}
