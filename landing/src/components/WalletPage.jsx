import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const WALLET_FEATURES = [
  {
    title: 'Monitor your HBAR reserve',
    description: 'Treasury Guard checks the balance through the Hedera Mirror Node. It reports a hold when the balance meets the reserve target you set for network fees.',
  },
  {
    title: 'Prepare a SAUCE-to-HBAR swap',
    description: 'When the reserve runs low, Treasury Guard checks the SaucerSwap V1 quote, SAUCE balance, and router allowance. It prepares the exact spend, minimum HBAR output, fee cap, and deadline for you to review.',
  },
  {
    title: 'Approve locally and reconcile',
    description: 'Sign from your own terminal. Treasury Guard saves the transaction ID and HashScan link, checks the consensus result, and can record confirmed top-ups with Hedera Consensus Service.',
  },
]

export function WalletPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Treasury Guard" title="A wallet for your Hedera treasury.">
        Keep HBAR available for network fees with a reserve policy, capped SaucerSwap top-ups, and local signing.
      </PageTitle>
      <FeatureList items={WALLET_FEATURES} label="Treasury Guard features" />
    </PageContent>
  )
}
