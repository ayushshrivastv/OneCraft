import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const WALLET_FEATURES = [
  {
    title: 'Control your keys',
    description: 'Every private key is stored on your own machine, inside the system Keychain. Nobody gets access to them, not even the agent that spends from them.',
  },
  {
    title: 'Run /wallet',
    description: 'Fast and simple. Run /wallet to see your balance instantly, then turn that context straight into the next action.',
  },
]

export function WalletPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Wallet" title="One wallet, every framework">
        A universal wallet across all your frameworks. Claude Code, Cursor, OpenClaw, Codex, and Hermes are supported out of the box.
      </PageTitle>
      <FeatureList items={WALLET_FEATURES} label="Wallet features" />
    </PageContent>
  )
}
