import { INSTALL_COMMAND } from '../utils/installCommand.js'
import '../styles/OneCraftTerminalPreview.css'

const previews = {
  install: {
    title: 'Install',
    prompt: '$',
    command: INSTALL_COMMAND,
    fields: [
      ['Agent hosts', 'Detected'],
      ['Wallet runtime', 'Installed locally'],
    ],
    status: 'Restart your agent to connect.',
  },
  wallet: {
    title: 'Wallet',
    prompt: '›',
    command: 'get_wallet_overview',
    fields: [
      ['Network', 'Solana'],
      ['Balance', '1.25 SOL'],
      ['Signing', 'Local'],
    ],
    status: 'Read-only request',
  },
  payments: {
    title: 'x402 Payment',
    prompt: '›',
    command: 'x402_preview_request',
    fields: [
      ['Network', 'Base'],
      ['Amount', '0.02 USDC'],
      ['Payment', 'Preview only'],
    ],
    status: 'Waiting for approval',
  },
}

export function OneCraftTerminalPreview({ kind }) {
  const preview = previews[kind]

  return (
    <div className={`onecraft-terminal onecraft-terminal--${kind}`}>
      <div className="onecraft-terminal__bar">
        <span className="onecraft-terminal__dots" aria-hidden="true">
          <i /><i /><i />
        </span>
        <span className="onecraft-terminal__title">{preview.title}</span>
        <span className="onecraft-terminal__example">Example</span>
      </div>
      <div className="onecraft-terminal__body">
        <div className="onecraft-terminal__command">
          <span aria-hidden="true">{preview.prompt}</span>
          <code>{preview.command}</code>
        </div>
        <dl className="onecraft-terminal__fields">
          {preview.fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="onecraft-terminal__status">{preview.status}</p>
      </div>
    </div>
  )
}
