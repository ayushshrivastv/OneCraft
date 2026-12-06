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
  reserve: {
    title: 'HBAR reserve',
    prompt: '$',
    command: 'wallet hedera-treasury preview',
    fields: [
      ['Network', 'Hedera'],
      ['Reserve asset', 'HBAR'],
      ['Decision', 'Hold or top up'],
    ],
    status: 'Checks your reserve target.',
  },
  swap: {
    title: 'SaucerSwap top-up',
    prompt: '$',
    command: 'wallet hedera-treasury prepare',
    fields: [
      ['Route', 'SAUCE → HBAR'],
      ['Venue', 'SaucerSwap V1'],
      ['Expiry', '3 minutes'],
    ],
    status: 'Operator approval required.',
  },
  receipt: {
    title: 'Settlement record',
    prompt: '$',
    command: 'wallet hedera-treasury status PLAN_ID',
    fields: [
      ['Transaction', 'HashScan'],
      ['Audit trail', 'Optional HCS receipt'],
    ],
    status: 'Review the saved transaction result.',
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
        <span className="onecraft-terminal__label">Preview</span>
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
