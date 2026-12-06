import { ArrowDown, ArrowRight, Terminal, Wallet, Zap } from 'lucide-react'
import { AppIcon, InstallButton } from './OneCraftLayout'
import { OneCraftTerminalPreview } from './OneCraftTerminalPreview'

const setupGuidePath = '/how-to-use#page-intro'

const facts = [
  { label: 'Runtime', value: 'Local desktop' },
  { label: 'Install', value: 'npx' },
  { label: 'Release', value: 'Beta' },
]

const previews = [
  {
    kind: 'install',
    label: 'Installation',
    title: 'Connect your agent.',
    description: 'One terminal command sets up a shared wallet runtime for the supported agent apps on your machine.',
    tone: 'blue',
    icon: Terminal,
    callout: 'One command. One local runtime.',
  },
  {
    kind: 'wallet',
    label: 'Wallet and DeFi',
    title: 'Give your agent a wallet.',
    description: 'Check balances, move assets, and use supported swaps and DeFi protocols through your agent.',
    tone: 'stone',
    icon: Wallet,
    callout: 'Your keys stay on your machine.',
  },
  {
    kind: 'payments',
    label: 'x402 payments',
    title: 'Pay for what your agent uses.',
    description: 'Preview a paid API request and settle it in USDC on Base through the wallet’s approval flow.',
    tone: 'lilac',
    icon: Zap,
    callout: 'Preview before you pay.',
  },
]

const flow = [
  { title: 'Run the installer', description: 'Open a terminal with Node.js 24, npm, and Python 3. Run the npx command.', href: '#install' },
  { title: 'Restart your agent', description: 'Connect OneCraft to Codex, Cursor, Claude Code, OpenClaw, or Hermes.', href: setupGuidePath },
  { title: 'Try your first wallet tool', description: 'Ask for a balance. Operations that move funds follow the wallet’s preview and approval flow.', href: '/wallet#page-intro' },
]

export function OneCraftHome({ onInstallClick }) {
  return (
    <>
      <main className="app-detail-main" id="main-content" tabIndex={-1}>
        <section className="app-hero" aria-labelledby="app-title">
          <AppIcon className="app-icon--full" />
          <div className="app-hero__identity">
            <div>
              <p className="app-eyebrow">A local wallet for AI agents</p>
              <h1 id="app-title">OneCraft</h1>
              <p>Your wallet, payments, and DeFi. One local runtime for the agents you use.</p>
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
            <div>
              <dt>Networks</dt>
              <dd>
                <ul className="app-facts__networks" role="list">
                  <li>Ethereum</li>
                  <li>Base</li>
                </ul>
              </dd>
            </div>
          </dl>
        </aside>

        <section className="app-introduction" id="about" tabIndex={-1} aria-label="About OneCraft">
          <p>Connect your agent to balances, swaps, and x402 payments through one shared wallet. You keep control of keys and signing on your machine.</p>
        </section>

        <figure className="app-overview">
          <div className="app-overview__stage">
            <div className="overview-terminal overview-terminal--wallet"><OneCraftTerminalPreview kind="wallet" /></div>
            <div className="overview-terminal overview-terminal--install"><OneCraftTerminalPreview kind="install" /></div>
            <div className="overview-terminal overview-terminal--payments"><OneCraftTerminalPreview kind="payments" /></div>
          </div>
          <figcaption><span>Install. Manage your wallet. Make payments.</span><span>Example terminal sessions</span></figcaption>
        </figure>

        <section className="screen-gallery" id="screens" tabIndex={-1} aria-labelledby="screens-title">
          <div className="section-heading">
            <p className="app-eyebrow">Inside OneCraft</p>
            <h2 id="screens-title">From install to your first payment.</h2>
          </div>
          <div className="screen-gallery__track" role="region" aria-label="OneCraft capability gallery" tabIndex={0}>
            {previews.map(({ kind, label, title, description, tone, icon, callout }) => {
              const Icon = icon
              return (
                <article className="screen-card" key={kind}>
                  <div className={`screen-card__visual screen-card__visual--${tone}`}>
                    <div className="screen-callout"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /><span>{callout}</span></div>
                    <div className="screen-terminal"><OneCraftTerminalPreview kind={kind} /></div>
                  </div>
                  <div className="screen-card__copy"><p>{label}</p><h3>{title}</h3><span>{description}</span></div>
                </article>
              )
            })}
          </div>
        </section>

        <section className="connected-flow" id="flow" tabIndex={-1} aria-labelledby="flow-title">
          <div className="section-heading">
            <p className="app-eyebrow">How it works</p>
            <h2 id="flow-title">Set up once. Use it across agents.</h2>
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
          <p className="app-eyebrow">Beta release</p>
          <div>
            <h2 id="preview-note-title">Built for your own machine.</h2>
            <p>The installer connects supported agents to a shared local runtime. Restart your connected agents after setup to load the wallet tools.</p>
          </div>
        </section>
      </main>

      <section className="install-section" id="install" tabIndex={-1} aria-labelledby="install-title">
        <div className="closing-install-card">
          <AppIcon />
          <p className="closing-install-card__eyebrow">OneCraft Wallet</p>
          <h2 id="install-title">Bring a wallet to the agents you use.</h2>
          <p>Install OneCraft from your desktop terminal with one npx command.</p>
          <InstallButton className="pill-button" onClick={onInstallClick} />
          <span>Node.js 24 · npm · Python 3</span>
        </div>
      </section>
    </>
  )
}
