import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const USE_CASES = [
  {
    title: 'Keep HBAR available for fees',
    description: 'Set a reserve target for a Hedera treasury account. Let your agent check the balance and report whether it needs a top-up.',
  },
  {
    title: 'Prepare a bounded top-up',
    description: 'Convert SAUCE to HBAR through SaucerSwap V1 within your spend, output, fee, and slippage limits. Review the trade before signing locally.',
  },
  {
    title: 'Reconcile treasury activity',
    description: 'Check the saved transaction in HashScan. Add an optional Hedera Consensus Service receipt to connect the prepared trade with its confirmed swap.',
  },
]

export function UseCasesPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Use cases" title="Manage a Hedera treasury with your agent.">
        Treasury Guard gives your agent the account context and swap terms you need to keep a Hedera treasury funded and traceable.
      </PageTitle>
      <FeatureList items={USE_CASES} label="OneCraft treasury use cases" />
    </PageContent>
  )
}
