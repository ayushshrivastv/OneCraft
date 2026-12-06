import { useEffect, useRef, useState } from 'react'
import { BookOpen, Check, ChevronRight, Copy, Terminal, X } from 'lucide-react'
import { INSTALL_COMMAND } from '../utils/installCommand'
import { AppIcon } from './OneCraftLayout'
import '../styles/InstallModal.css'

const SKILL_PATH = '/skill.md'

export function InstallModal({ isOpen, onClose }) {
  const dialogRef = useRef(null)
  const titleRef = useRef(null)
  const [copyStatus, setCopyStatus] = useState(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    titleRef.current.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  async function handleCopy(value, key) {
    try {
      await navigator.clipboard.writeText(value)
      setCopyStatus({ key, copied: true })
    } catch {
      setCopyStatus({ key, copied: false })
    }
  }

  function closeDialog() {
    dialogRef.current.close()
    onClose()
  }

  function handleCancel(event) {
    event.preventDefault()
    closeDialog()
  }

  if (!isOpen) return null

  return (
    <dialog
      ref={dialogRef}
      className="install-modal"
      aria-labelledby="install-modal-title"
      aria-describedby="install-modal-description"
      onCancel={handleCancel}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDialog()
      }}
    >
      <div className="install-modal-content">
        <button type="button" className="install-modal-close" onClick={closeDialog} aria-label="Close install dialog">
          <X size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>

        <div className="install-modal-header">
          <AppIcon className="install-modal-icon" />
          <h2 ref={titleRef} id="install-modal-title" className="install-modal-title" tabIndex={-1}>Install OneCraft</h2>
          <p id="install-modal-description" className="install-modal-copy">
            Run the command in a desktop terminal, then restart your agent.
          </p>
        </div>

        <div className="install-modal-body">
          <div className="install-modal-terminal">
            <div className="install-modal-terminal-bar">
              <span><Terminal size={16} strokeWidth={1.8} aria-hidden="true" />Terminal</span>
              <button type="button" className="install-modal-copy-btn" onClick={() => handleCopy(INSTALL_COMMAND, 'command')} aria-label="Copy install command">
                {copyStatus?.key === 'command' && copyStatus.copied
                  ? <><Check size={15} aria-hidden="true" /> Copied</>
                  : <><Copy size={15} aria-hidden="true" /> Copy command</>}
              </button>
            </div>
            <pre className="install-modal-code" tabIndex={0} role="region" aria-label="OneCraft install command"><code>{INSTALL_COMMAND}</code></pre>
          </div>
          <p className="install-modal-requirements">Requires Node.js 24, npm, and Python 3.10 or later.</p>

          <div className="install-modal-guide">
            <a className="install-modal-link" href="/how-to-use" onClick={closeDialog} aria-label="Open the agent setup guide">
              <span className="install-modal-guide-icon"><BookOpen size={18} strokeWidth={1.7} aria-hidden="true" /></span>
              <span>
                <strong>Agent setup guide</strong>
                <small>Share with your agent</small>
              </span>
              <ChevronRight className="install-modal-guide-arrow" size={15} aria-hidden="true" />
            </a>
            <button type="button" className="install-modal-copy-link" onClick={() => handleCopy(new URL(SKILL_PATH, window.location.origin).href, 'link')} aria-label="Copy skill.md link">
              {copyStatus?.key === 'link' && copyStatus.copied ? 'Copied' : 'Copy link'}
            </button>
          </div>

          <div className="install-modal-status" data-error={copyStatus?.copied === false} role="status">
            {copyStatus && (copyStatus.copied
              ? `${copyStatus.key === 'command' ? 'Install command' : 'Setup guide link'} copied.`
              : copyStatus.key === 'command'
                ? 'Select and copy the command directly.'
                : 'Use your browser’s Copy Link Address action.')}
          </div>
        </div>
      </div>
    </dialog>
  )
}
