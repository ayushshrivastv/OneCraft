import { useEffect, useRef, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { OneCraftHome } from './components/OneCraftHome'
import { OneCraftLayout } from './components/OneCraftLayout'
import { InstallModal } from './components/InstallModal'
import { ProductPage } from './components/ProductPage'
import { WalletPage } from './components/WalletPage'
import { ConnectorsPage } from './components/ConnectorsPage'
import { UseCasesPage } from './components/UseCasesPage'
import { HowToUsePage } from './components/HowToUsePage'
import { AboutOneCraftPage } from './components/AboutOneCraftPage'
import { ForInvestorsPage } from './components/ForInvestorsPage'
import { TermsPage } from './components/TermsPage'
import { OnboardingPage } from './components/OnboardingPage'
import { getMetadataForPage, normalizePathname, resolveRoute } from './routes'
import './index.css'

const pages = {
  home: OneCraftHome,
  wallet: WalletPage,
  connectors: ConnectorsPage,
  product: ProductPage,
  'use-cases': UseCasesPage,
  'how-to-use': HowToUsePage,
  'for-investors': ForInvestorsPage,
  about: AboutOneCraftPage,
  terms: TermsPage,
  onboard: OnboardingPage,
}

function ensureMetaTag(selector, attributeName, attributeValue) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attributeName, attributeValue)
    document.head.appendChild(element)
  }
  return element
}

function updateDocumentMetadata(page) {
  const metadata = getMetadataForPage(page)

  document.title = metadata.title

  ensureMetaTag('meta[name="description"]', 'name', 'description').setAttribute('content', metadata.description)
  ensureMetaTag('meta[property="og:title"]', 'property', 'og:title').setAttribute('content', metadata.title)
  ensureMetaTag('meta[property="og:description"]', 'property', 'og:description').setAttribute('content', metadata.description)
  ensureMetaTag('meta[property="og:url"]', 'property', 'og:url').setAttribute('content', metadata.canonicalUrl)
  ensureMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title').setAttribute('content', metadata.title)
  ensureMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description').setAttribute('content', metadata.description)

  const canonical = document.head.querySelector('link[rel="canonical"]')
  if (canonical) {
    canonical.setAttribute('href', metadata.canonicalUrl)
  }
}

function App({ initialPage, initialPath, suppressNavigation = false }) {
  const [page, setPage] = useState(() => {
    if (initialPage) {
      return initialPage
    }

    if (typeof window === 'undefined') {
      const route = resolveRoute({ pathname: initialPath ?? '/', hash: '' })
      return route.page ?? 'home'
    }

    const route = resolveRoute(window.location)
    return route.page ?? 'home'
  })
  const [installModalOpen, setInstallModalOpen] = useState(false)
  const pendingScroll = useRef(null)

  useEffect(() => {
    if (suppressNavigation || typeof window === 'undefined') {
      return undefined
    }

    const syncRoute = ({ replace = false } = {}) => {
      const route = resolveRoute(window.location)

      if (route.redirectPath) {
        const nextMethod = replace ? 'replaceState' : 'pushState'
        window.history[nextMethod](null, '', route.redirectPath)
        const redirectedRoute = resolveRoute({
          pathname: route.redirectPath,
          hash: '',
        })
        setPage(redirectedRoute.page)
        return
      }

      setPage(route.page)
    }

    const onPopState = () => {
      pendingScroll.current = window.location.hash || null
      syncRoute({ replace: true })
    }

    const onDocumentClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target.closest('a[href]')
      if (!anchor) return
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return

      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return

      const nextUrl = new URL(anchor.href, window.location.origin)
      if (nextUrl.origin !== window.location.origin) return
      if (nextUrl.pathname.endsWith('.md') || nextUrl.pathname.endsWith('.txt')) return

      if (normalizePathname(nextUrl.pathname) === normalizePathname(window.location.pathname)) return

      event.preventDefault()
      pendingScroll.current = nextUrl.hash
      window.history.pushState(null, '', `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`)
      syncRoute()
    }

    syncRoute({ replace: true })
    window.addEventListener('popstate', onPopState)
    document.addEventListener('click', onDocumentClick)

    return () => {
      window.removeEventListener('popstate', onPopState)
      document.removeEventListener('click', onDocumentClick)
    }
  }, [suppressNavigation])

  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }
    updateDocumentMetadata(page)

    const hash = pendingScroll.current
    pendingScroll.current = null
    if (hash === null) return

    const section = hash && document.getElementById(hash.slice(1))
    if (section) {
      section.focus({ preventScroll: true })
      section.scrollIntoView({ block: 'start' })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [page])

  const Page = pages[page] ?? OneCraftHome
  const openInstall = () => setInstallModalOpen(true)

  return (
    <>
      <OneCraftLayout page={page} onInstallClick={openInstall}>
        <Page onInstallClick={openInstall} />
      </OneCraftLayout>
      {installModalOpen && (
        <InstallModal isOpen={installModalOpen} onClose={() => setInstallModalOpen(false)} />
      )}
      {/* Renders null and injects its script on mount, so prerendering is unaffected.
          Reports the raw pathname, which is what we want: every route here is static. */}
      <Analytics />
    </>
  )
}

export default App
