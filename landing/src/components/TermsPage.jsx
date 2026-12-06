import { FeatureList, PageContent, PageTitle } from './OneCraftPage'

const SECTIONS = [
  {
    title: 'Beta Version',
    description: 'OneCraft Wallet is in beta. Do not use it as your primary wallet, and always account for operational and security risks before using it.',
  },
  {
    title: 'Not Financial Advice',
    description: 'Nothing on this site or in the API responses constitutes financial, investment, legal, or tax advice. Any decisions remain solely your responsibility.',
  },
  {
    title: 'DYOR / NFA',
    description: 'Always do your own research before acting on any data. NFA: not financial advice.',
  },
  {
    title: 'Data and Availability',
    description: 'Data is sourced from third-party providers and may be delayed, incomplete, or unavailable. We do not guarantee uninterrupted service or absolute accuracy.',
  },
]

export function TermsPage() {
  return (
    <PageContent>
      <PageTitle eyebrow="Terms" title="Terms and risk disclosure">
        Please review these terms before using OneCraft. By using the website or MCP endpoint, you acknowledge and agree to the statements below.
      </PageTitle>
      <FeatureList items={SECTIONS} label="OneCraft terms" />
    </PageContent>
  )
}
