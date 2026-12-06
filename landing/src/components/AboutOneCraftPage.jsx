import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const PILLARS = [
  {
    title: 'Agent-native by design',
    description: 'OneCraft was built for machine-to-machine workflows first. Every tool returns predictable JSON with stable keys, so agents can plan, compare and execute without fragile parsers.',
  },
  {
    title: 'Reliability over novelty',
    description: 'The stack is engineered around continuity. Price data follows a fallback chain, responses are cached with sensible TTLs, and provider outages degrade gracefully instead of breaking flows.',
  },
  {
    title: 'Open financial coverage',
    description: 'From market structure to on-chain execution context, the goal is broad and practical coverage: pricing, DeFi metrics, wallet state, gas conditions, and identity for autonomous agents.',
  },
]

export function AboutOneCraftPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="About OneCraft" title="The finance layer for autonomous agents">
        OneCraft connects AI systems to financial context through one protocol endpoint, with structured tools and production behavior from day one.
      </PageTitle>
      <FeatureList items={PILLARS} label="How OneCraft works" />
    </PageContent>
  )
}
