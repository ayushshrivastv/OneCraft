import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  integrations: [
    starlight({
      title: "OneCraft Docs",
      favicon: "/onecraft-favicon.png",
      description: "Documentation for the OneCraft wallet and finance stack.",
      head: [],
      disable404Route: true,
      social: {
        github: "https://github.com/ayushshrivastv/OneCraft"
      },
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Overview", slug: "index" },
            { label: "Quick Start", slug: "getting-started/quick-start" }
          ]
        },
        {
          label: "Wallet",
          items: [
            { label: "Architecture", slug: "wallet/architecture" },
            { label: "Capabilities", slug: "wallet/capabilities" },
            { label: "Hedera Treasury Guard", slug: "wallet/hedera" },
            { label: "Solana Wallet", slug: "wallet/solana" },
            { label: "EVM Wallet", slug: "wallet/evm" },
            { label: "x402 Payments", slug: "wallet/x402" }
          ]
        },
        {
          label: "Connectors",
          items: [
            { label: "Overview", slug: "connectors" },
            { label: "Use Connectors", slug: "connectors/use-connectors" },
            { label: "Build a Read-Only Connector", slug: "connectors/build-read-only" }
          ]
        },
        {
          label: "Infrastructure",
          items: [
            { label: "Provider Gateway", slug: "infrastructure/provider-gateway" },
            { label: "MCP Server", slug: "infrastructure/mcp-server" }
          ]
        }
      ]
    })
  ]
});
