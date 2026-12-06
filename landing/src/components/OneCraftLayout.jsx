import { useRef, useState } from 'react'
import { Menu, Terminal, X } from 'lucide-react'
import { OneCraftBackdrop } from './OneCraftBackdrop'
import '../styles/OneCraftHome.css'
import '../styles/OneCraftLogo.css'

const homeNavigation = [
  { label: 'About', href: '#about' },
  { label: 'Capabilities', href: '#screens' },
  { label: 'How it works', href: '#flow' },
]

const footerNavigation = [
  { id: 'wallet', label: 'Wallet', href: '/wallet#page-intro' },
  { id: 'connectors', label: 'Connectors', href: '/connectors#page-intro' },
  { id: 'use-cases', label: 'Use cases', href: '/use-cases#page-intro' },
  { id: 'how-to-use', label: 'Setup guide', href: '/how-to-use#page-intro' },
]

const pageNavigation = footerNavigation.filter(({ id }) => id !== 'use-cases')

export function InstallButton({ className, onClick }) {
  return (
    <button type="button" className={`install-button ${className}`} onClick={onClick}>
      Install with npx
      <Terminal size={18} strokeWidth={1.8} aria-hidden="true" />
    </button>
  )
}

export function AppIcon({ className = '' }) {
  return (
    <span className={`app-icon ${className}`.trim()} aria-hidden="true">
      <img src="/onecraft-mark.webp" alt="" width="320" height="320" decoding="async" />
    </span>
  )
}

function Brand() {
  return (
    <span className="site-brand" aria-hidden="true">
      <AppIcon className="brand-icon" />
      <span>OneCraft</span>
    </span>
  )
}

function SiteHeader({ page, onInstallClick }) {
  const home = page === 'home'
  const navigation = home ? homeNavigation : pageNavigation
  const menuRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const openMenu = () => {
    menuRef.current.showModal()
    setMenuOpen(true)
  }
  const closeMenu = () => menuRef.current.close()

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand-link" href={home ? '#top' : '/'} aria-label="OneCraft home"><Brand /></a>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navigation.map(({ label, href, id }) => <a href={href} key={href} aria-current={id && id === page ? 'page' : undefined}>{label}</a>)}
          </nav>
          <div className="site-header__actions">
            <InstallButton className="header-install" onClick={onInstallClick} />
            <button
              type="button"
              className="menu-button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="site-navigation"
              onClick={openMenu}
            >
              <Menu size={24} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog className="menu-dialog" id="site-navigation" ref={menuRef} aria-label="Navigation menu" onClose={() => setMenuOpen(false)}>
        <div className="menu-dialog__panel">
          <div className="menu-dialog__heading">
            <Brand />
            <button type="button" aria-label="Close navigation menu" onClick={closeMenu}>
              <X size={24} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            {navigation.map(({ label, href, id }) => <a href={href} key={href} aria-current={id && id === page ? 'page' : undefined} onClick={closeMenu}>{label}</a>)}
            {home && <a href="/how-to-use#page-intro" onClick={closeMenu}>Setup guide</a>}
          </nav>
          <InstallButton className="menu-install" onClick={() => { closeMenu(); onInstallClick() }} />
        </div>
      </dialog>
    </>
  )
}

export function OneCraftLayout({ page, onInstallClick, children }) {
  return (
    <div className="onecraft-home" id="top">
      <OneCraftBackdrop />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader page={page} onInstallClick={onInstallClick} />
      {children}
      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__primary">
            <div className="footer-brand">
              <a href={page === 'home' ? '#top' : '/'} aria-label="OneCraft home"><Brand /></a>
              <p className="footer-brand__statement">A local wallet for the agents you work with.</p>
            </div>
            <nav className="footer-nav" aria-label="Footer">
              {footerNavigation.map(({ id, label, href }) => <a href={href} key={id}>{label}</a>)}
              <a className="footer-nav__install" href={page === 'home' ? '#install' : '/#install'}>Install with npx</a>
            </nav>
          </div>
          <div className="site-footer__meta">
            <div>
              <span>© 2026 OneCraft.</span>
              <nav aria-label="More OneCraft links">
                <a href="/about">About</a>
                <a href="/terms">Terms</a>
              </nav>
            </div>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
