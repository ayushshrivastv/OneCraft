import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const USE_CASES = [
  {
    title: 'Keep HBAR available for fees',
    description: 'Set an HBAR reserve target. Treasury Guard checks the Hedera Mirror Node and reports whether the balance needs a top-up.',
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
      <PageTitle eyebrow="Use cases" title="Manage a Hedera treasury.">
        Treasury Guard gives you the account balance, prepared trade terms, and consensus result in one terminal workflow.
      </PageTitle>
      <FeatureList items={USE_CASES} label="OneCraft treasury use cases" />
    </PageContent>
  )
}
