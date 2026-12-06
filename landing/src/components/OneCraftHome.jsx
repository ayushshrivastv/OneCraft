import { ArrowDown, ArrowLeftRight, ArrowRight, Receipt, ShieldCheck } from 'lucide-react'
import { AppIcon, InstallButton } from './OneCraftLayout'
import { OneCraftTerminalPreview } from './OneCraftTerminalPreview'

const facts = [
  { label: 'Treasury network', value: 'Hedera' },
  { label: 'Reserve asset', value: 'HBAR' },
  { label: 'Swap venue', value: 'SaucerSwap' },
  { label: 'Install', value: 'npx' },
]

const previews = [
  {
    kind: 'reserve',
    label: 'Treasury Guard',
    title: 'Keep HBAR in reserve.',
    description: 'Check your Hedera account against the HBAR target you set. If the reserve is funded, your agent reports a hold.',
    tone: 'blue',
    icon: ShieldCheck,
    callout: 'Your HBAR reserve policy',
  },
  {
    kind: 'swap',
    label: 'SaucerSwap V1',
    title: 'Prepare a top-up.',
    description: 'When the reserve falls below target, Treasury Guard checks balances and allowance, then quotes a policy-limited SAUCE-to-HBAR swap.',
    tone: 'stone',
    icon: ArrowLeftRight,
    callout: 'SAUCE to HBAR',
  },
  {
    kind: 'receipt',
    label: 'Approval and receipts',
    title: 'Approve and reconcile.',
    description: 'Review the exact trade and sign locally. Follow the transaction in HashScan and optionally log a receipt to Hedera Consensus Service.',
    tone: 'lilac',
    icon: Receipt,
    callout: 'Sign in your own terminal',
  },
]

const flow = [
  { title: 'Install and connect your agent', description: 'Run the npx installer and restart Codex, Cursor, Claude Code, OpenClaw, or Hermes.', href: '#install' },
  { title: 'Set your HBAR reserve', description: 'Choose your Hedera account, reserve target, and limits for SAUCE spend, fees, and slippage.', href: '/how-to-use#treasury-policy-title' },
  { title: 'Review a SaucerSwap top-up', description: 'Check the prepared trade, approve it in your terminal, and reconcile the result in HashScan.', href: '/wallet#page-intro' },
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

        <figure className="app-overview">
          <div className="app-overview__stage">
            <div className="overview-terminal"><OneCraftTerminalPreview kind="reserve" /></div>
            <div className="overview-terminal overview-terminal--install"><OneCraftTerminalPreview kind="install" /></div>
            <div className="overview-terminal"><OneCraftTerminalPreview kind="swap" /></div>
          </div>
          <figcaption><span>Install OneCraft, check your reserve, and prepare a top-up.</span><span>Terminal previews</span></figcaption>
        </figure>

        <section className="screen-gallery" id="screens" tabIndex={-1} aria-labelledby="screens-title">
          <div className="section-heading">
            <p className="app-eyebrow">Inside OneCraft</p>
            <h2 id="screens-title">How Treasury Guard works.</h2>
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
            <p>The agent can prepare and track a trade. Treasury Guard checks the quote and policy again before you sign with your Hedera account in your own terminal.</p>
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
