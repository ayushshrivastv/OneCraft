import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const FEATURES = [
  {
    title: 'Real-time prices',
    description: 'Batch queries up to 50 symbols in a single call. Automatic fallback chain keeps data flowing when primary sources hit limits.',
    tags: ['CoinGecko → CoinCap', '30s TTL'],
  },
  {
    title: 'DeFi intelligence',
    description: 'Protocol TVL, pool yields, fees and revenue, stablecoin supply — every metric an agent needs to reason about DeFi.',
    tags: ['DeFiLlama', '5–10min TTL'],
  },
  {
    title: 'On-chain analytics',
    description: 'Native balances, ERC-20 portfolios, transaction history and gas prices across six chains — via public RPC with no key required.',
    tags: ['PublicNode · Alchemy · Etherscan', '2min TTL'],
  },
  {
    title: 'AI agent identity',
    description: 'Resolve ERC-8004 agent tokens to their on-chain owner, linked wallet and metadata URI. The identity layer for autonomous finance.',
    tags: ['ERC-8004 IdentityRegistry', '2min TTL'],
  },
]

export function ProductPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="MCP · Beta" title="Infrastructure for agentic finance">
        OneCraft gives AI agents a protocol-level finance stack for reading markets, querying chains, and understanding DeFi.
      </PageTitle>
      <FeatureList items={FEATURES} label="Finance MCP capabilities" />
    </PageContent>
  )
}
