import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const PILLARS = [
  {
    title: 'Account data from Hedera',
    description: 'Treasury Guard reads HBAR balances and SAUCE allowances through the Hedera Mirror Node to decide whether the reserve needs a top-up.',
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
        OneCraft brings HBAR reserve checks, SaucerSwap trade preparation, and local operator approval together.
      </PageTitle>
      <FeatureList items={PILLARS} label="How OneCraft works" />
    </PageContent>
  )
}
