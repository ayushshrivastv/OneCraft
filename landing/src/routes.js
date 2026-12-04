export const DEFAULT_SITE_ORIGIN = 'https://onecraftwallet.vercel.app'

function getSiteOrigin() {
  const env = globalThis.process?.env ?? {}
  const configured = import.meta.env?.VITE_ONECRAFT_SITE_ORIGIN
    || env.ONECRAFT_SITE_URL
    || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || DEFAULT_SITE_ORIGIN
  const url = new URL(configured)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('The OneCraft site URL must be an HTTP or HTTPS origin.')
  }
  return url.origin
}

export const SITE_ORIGIN = getSiteOrigin()

export const DEFAULT_DESCRIPTION = 'OneCraft Wallet uses Hedera Treasury Guard to monitor HBAR reserves, prepare SaucerSwap top-ups, and keep transaction approval on your machine.'

export const ROUTES = {
  home: {
    path: '/',
    title: 'OneCraft Wallet | Hedera Treasury Guard',
    description: DEFAULT_DESCRIPTION,
  },
  wallet: {
    path: '/wallet',
    title: 'OneCraft Wallet | Hedera Treasury Guard',
    description: 'Monitor HBAR reserves, prepare a SaucerSwap top-up, and approve transactions locally with OneCraft Treasury Guard.',
  },
  connectors: {
    path: '/connectors',
    title: 'OneCraft Connectors | Optional Tools for Your Agent',
    description: 'Connect optional read-only crypto, DeFi, and agent-service tools to OneCraft locally. Review every connector before enabling it.',
  },
  product: {
    path: '/mcp',
    title: 'OneCraft MCP | Infrastructure for Agentic Finance',
    description: 'Query prices, chains, wallets, and DeFi data through OneCraft MCP, a protocol-level finance stack built for AI agents.',
  },
  'use-cases': {
    path: '/use-cases',
    title: 'OneCraft Use Cases | Hedera Treasury Workflows',
    description: 'Maintain an HBAR reserve, prepare SAUCE-to-HBAR swaps, and reconcile treasury activity in HashScan.',
  },
  'how-to-use': {
    path: '/how-to-use',
    title: 'Set Up OneCraft | Hedera Treasury Guard',
    description: 'Configure an HBAR reserve, review SaucerSwap top-ups, sign locally, and verify the result on Hedera.',
  },
  'for-investors': {
    path: '/for-investors',
    title: 'OneCraft for Investors | Investor Overview',
    description: 'Investor overview for OneCraft: the AI-native wallet and finance layer for agentic payments, DeFi activity, and onchain execution.',
  },
  about: {
    path: '/about',
    title: 'About OneCraft | Hedera Treasury for AI Agents',
    description: 'Learn how OneCraft uses Hedera Mirror Node, SaucerSwap, and Hedera Consensus Service to manage and reconcile an HBAR reserve.',
  },
  terms: {
    path: '/terms',
    title: 'OneCraft Terms | Risk Disclosure',
    description: 'Review OneCraft beta terms, risk disclosures, financial disclaimer language, and data availability caveats.',
  },
  onboard: {
    path: '/onboard',
    title: 'OneCraft Welcome Bonus | Try Agentic Commerce',
    description: 'Connect GitHub or X to claim a welcome bonus on Base, then let your agent make its first x402 payments from a wallet on your own machine.',
  },
}

export const PATH_TO_PAGE = Object.fromEntries(
  Object.entries(ROUTES).map(([page, route]) => [route.path, page]),
)

export const PRERENDER_PAGES = Object.keys(ROUTES)
export const PRERENDER_PATHS = PRERENDER_PAGES.map((page) => ROUTES[page].path)

// Prerender every route for direct visits. The sitemap lists pages in the site navigation.
export const SITEMAP_PAGES = ['home', 'wallet', 'connectors', 'use-cases', 'how-to-use', 'product', 'about', 'terms']
export const SITEMAP_PATHS = SITEMAP_PAGES.map((page) => ROUTES[page].path)

export const LEGACY_HASH_REDIRECTS = {
  '#wallet': ROUTES.wallet.path,
  '#mcp': ROUTES.product.path,
  '#product': ROUTES.product.path,
  '#use-cases': ROUTES['use-cases'].path,
  '#how-to-use': ROUTES['how-to-use'].path,
  '#for-investors': ROUTES['for-investors'].path,
  '#about-agent-layer': ROUTES.about.path,
  '#terms': ROUTES.terms.path,
}

export const PATH_REDIRECTS = {
  '/product': ROUTES.product.path,
  '/about-agent-layer': ROUTES.about.path,
}

export function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return '/'
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}

export function resolveRoute(locationLike) {
  const normalizedPath = normalizePathname(locationLike.pathname)
  const legacyPath = normalizedPath === '/' ? LEGACY_HASH_REDIRECTS[locationLike.hash] : undefined

  if (legacyPath) {
    return { redirectPath: legacyPath }
  }

  const redirectedPath = PATH_REDIRECTS[normalizedPath]
  if (redirectedPath) {
    return { redirectPath: redirectedPath }
  }

  const page = PATH_TO_PAGE[normalizedPath]
  if (page) {
    return { page, path: ROUTES[page].path }
  }

  return { redirectPath: ROUTES.home.path }
}

export function getMetadataForPage(page) {
  const route = ROUTES[page] ?? ROUTES.home
  return {
    ...route,
    canonicalUrl: `${SITE_ORIGIN}${route.path}`,
  }
}
