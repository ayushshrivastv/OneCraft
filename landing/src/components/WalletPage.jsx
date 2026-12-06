import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const WALLET_FEATURES = [
  {
    title: 'Monitor your HBAR reserve',
    description: 'Treasury Guard reads the balance on your Hedera account and compares it with the minimum reserve you set for network fees.',
  },
  {
    title: 'Prepare a SAUCE-to-HBAR swap',
    description: 'When the reserve runs low, your agent checks the live SaucerSwap V1 quote against the treasury policy. It prepares the exact spend, minimum HBAR output, fee cap, and deadline for you to review.',
  },
  {
    title: 'Approve locally and reconcile',
    description: 'Sign from your own terminal. Treasury Guard saves the transaction ID and HashScan link and can record confirmed top-ups in Hedera Consensus Service.',
  },
]

export function WalletPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Treasury Guard" title="A wallet for your Hedera treasury.">
        Connect Codex, Cursor, Claude Code, OpenClaw, or Hermes to the local OneCraft runtime. The agent prepares the trade and you keep control of signing.
      </PageTitle>
      <FeatureList items={WALLET_FEATURES} label="Treasury Guard features" />
    </PageContent>
  )
}
