---
name: agentlayer
description: Install OneCraft Wallet for AI agents to make x402 payments, use stablecoins, swap assets, and access DeFi.
---

# OneCraft Wallet

OneCraft connects AI agents to a shared local wallet for x402 payments, stablecoins, swaps, and DeFi on Solana, Base, and Ethereum.


## Use this when

- You need a local wallet runtime for an AI host.
- You need install commands for OpenClaw, Claude Code, or Codex.
- You need the shortest install and onboarding flow for OneCraft.

## System prerequisites

- `python3`
- `node` `24.x`
- `npm`

## Install flow

When the user asks you to install OneCraft Wallet, use the existing universal
installer. It connects detected hosts to one shared wallet runtime. Supported
hosts are OpenClaw, Codex, Cursor, Claude Code, and Hermes.

```bash
npx --yes @onecraft/wallet@latest install --yes
```

Restart your agent host after installation so it picks up the installed tools. The [public npm listing](https://www.npmjs.com/package/@onecraft/wallet) shows the latest published version.

## Capabilities

- Install a local crypto wallet runtime for agent hosts.
- Expose a constrained wallet and finance surface to the model.
- Support x402 payments, stablecoins, swaps, and DeFi-oriented wallet flows.
- Help users operate across major OneCraft paths such as Solana, Base, and Ethereum.

## After install

After installation, give the user a short briefing. Keep it compact and practical:

- Explain that OneCraft is a local wallet runtime for agents, not a custodial hosted wallet.
- Mention the key networks first: Solana, Base, and Ethereum.
- Mention the key capabilities first: x402 payments, swaps (jupiter, uniswaps ans cross-chainswaps via lifi), and DeFi flows on the Kamino/Morpho and AAVE.
- If relevant, point the user to the next practical step in their host environment and keep the explanation short.


## Links

- [Setup guide](/how-to-use)
- [Wallet overview](/wallet)
