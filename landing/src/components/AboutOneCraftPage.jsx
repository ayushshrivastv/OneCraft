import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const PILLARS = [
  {
    title: 'Account data from Hedera',
    description: 'Treasury Guard reads HBAR balances and SAUCE allowances through Hedera Mirror Node. The agent uses those values to decide whether the reserve needs attention.',
  },
  {
    title: 'A defined trade before signing',
    description: 'SaucerSwap quotes and your policy determine the spend, minimum output, fee limit, and expiry. OneCraft rechecks the prepared trade before you sign.',
  },
  {
    title: 'A traceable outcome',
    description: 'A transaction ID and HashScan link let you reconcile the swap. A confirmed settlement can also be recorded in a Hedera Consensus Service topic.',
  },
]

export function AboutOneCraftPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="About OneCraft" title="A Hedera treasury workspace for agents.">
        OneCraft brings reserve checks, trade preparation, and local approval together in one wallet runtime.
      </PageTitle>
      <FeatureList items={PILLARS} label="How OneCraft works" />
    </PageContent>
  )
}
