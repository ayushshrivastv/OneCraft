import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const USE_CASES = [
  {
    title: 'Buy any service',
    description: 'x402 gives your agent the means to expand its own capabilities and reach any paid API or service, with no fees and no subscriptions. Send email, pull fresh and relevant data, and get better research out of the tools a model cannot reach on its own.',
  },
  {
    title: 'Execute in DeFi',
    description: 'Find opportunities on-chain and act on them. Your agent compares yields, builds strategies of real complexity, and keeps them running long after you have stopped watching.',
  },
  {
    title: 'Spend anywhere',
    description: 'Crypto is not the limit. Get prepaid and gift cards from the same balance, and pay wherever you need to.',
  },
]

export function UseCasesPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Use cases" title="From thinking to execution">
        OneCraft turns Claude, OpenClaw, and other agents from reasoning about finance into actually executing it.
      </PageTitle>
      <FeatureList items={USE_CASES} label="OneCraft use cases" />
    </PageContent>
  )
}
