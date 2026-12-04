import { next } from '@vercel/functions'
import { HEDERA_QUOTE_COMMAND, INSTALL_COMMAND } from './src/utils/installCommand.js'
import { DEFAULT_DESCRIPTION, PATH_REDIRECTS, PATH_TO_PAGE, ROUTES, normalizePathname } from './src/routes.js'

const PUBLIC_API_PATHS = new Set([
  '/api/onboarding/providers',
  '/api/onboarding/session',
  '/api/onboarding/claim-invite',
  '/api/onboarding/replace-invite',
  '/api/onboarding/bind-wallet',
])

const SITE_LINKS = [
  '[Treasury Guard](/wallet)',
  '[Use cases](/use-cases)',
  '[Setup guide](/how-to-use)',
  '[Sitemap](/sitemap.xml)',
]

function qualityFor(accept, type) {
  let best = { specificity: -1, quality: 0 }
  for (const part of accept.split(',')) {
    const [media, ...parameters] = part.trim().toLowerCase().split(';')
    const specificity = media === type ? 2 : media === 'text/*' ? 1 : media === '*/*' ? 0 : -1
    if (specificity < 0) continue
    const qualityParameter = parameters.map((parameter) => parameter.trim()).find((parameter) => parameter.startsWith('q='))
    const quality = qualityParameter ? Number(qualityParameter.slice(2)) : 1
    if (!Number.isFinite(quality) || quality < 0 || quality > 1) continue
    if (specificity > best.specificity || (specificity === best.specificity && quality > best.quality)) {
      best = { specificity, quality }
    }
  }
  return best
}

export function prefersMarkdown(accept = '') {
  const markdown = qualityFor(accept, 'text/markdown')
  const html = qualityFor(accept, 'text/html')
  return markdown.quality > 0 && (
    markdown.quality > html.quality ||
    (markdown.quality === html.quality && markdown.specificity > html.specificity)
  )
}

function markdownPage(page) {
  const route = ROUTES[page]
  const introduction = page === 'home' ? DEFAULT_DESCRIPTION : route.description
  return [
    `# ${route.title}`,
    introduction,
    'Treasury Guard checks the HBAR reserve on a Hedera account and prepares policy-limited SAUCE-to-HBAR swaps through SaucerSwap V1. The operator signs locally and can reconcile the transaction through the Hedera Mirror Node and HashScan.',
    `## Read a Treasury Guard quote\n\nFrom the OneCraft checkout, run:\n\n\`\`\`bash\ncd hedera-treasury\nnpm ci --ignore-scripts\n${HEDERA_QUOTE_COMMAND}\n\`\`\``,
    `## Install the OneCraft wallet\n\n\`${INSTALL_COMMAND}\``,
    SITE_LINKS.map(link => `- ${link}`).join('\n'),
  ].join('\n\n') + '\n'
}

function markdownResponse(body, status = 200, isHead = false) {
  return new Response(isHead ? null : body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

export default function middleware(request) {
  const pathname = normalizePathname(new URL(request.url).pathname)
  const isRead = request.method === 'GET' || request.method === 'HEAD'

  if (pathname.startsWith('/api/')) {
    if (pathname === '/api/auth' || pathname.startsWith('/api/auth/')) return next()
    const policyLink = `<${new URL('/api-policy.md', request.url)}>; rel="deprecation"; type="text/markdown"`
    const legacyVersion = request.headers.get('x-agentlayer-api-version')
    const version = request.headers.get('x-onecraft-api-version') || legacyVersion || '1'
    const versionHeaders = { 'X-OneCraft-API-Version': '1', Link: policyLink }
    if (legacyVersion !== null) versionHeaders['X-AgentLayer-API-Version'] = '1'
    if (version !== '1') {
      return new Response(JSON.stringify({
        ok: false,
        error: 'unsupported_api_version',
        message: `API version ${version} is not supported.`,
        hint: 'Use X-OneCraft-API-Version: 1 or omit the header. See /api-policy.md.',
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...versionHeaders },
      })
    }
    if (PUBLIC_API_PATHS.has(pathname)) return next({ headers: versionHeaders })
    return new Response(JSON.stringify({
      ok: false,
      error: 'not_found',
      message: 'This API endpoint does not exist.',
      hint: 'See /openapi.json for the available onboarding API endpoints.',
    }), {
      status: 404,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...versionHeaders },
    })
  }

  const page = PATH_TO_PAGE[PATH_REDIRECTS[pathname] || pathname]
  if (page && isRead) {
    if (prefersMarkdown(request.headers.get('accept') || '')) return markdownResponse(markdownPage(page), 200, request.method === 'HEAD')
    return next({ headers: { Vary: 'Accept' } })
  }

  if (!page && isRead && prefersMarkdown(request.headers.get('accept') || '') && !pathname.includes('.')) {
    return markdownResponse('# 404 Not Found\n\nThis OneCraft page does not exist. See the [setup guide](/how-to-use) or [sitemap](/sitemap.xml).\n', 404, request.method === 'HEAD')
  }

  return next()
}
