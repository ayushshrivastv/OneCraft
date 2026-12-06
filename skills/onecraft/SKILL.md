---
name: onecraft-hedera-treasury
description: Monitor an HBAR reserve, prepare policy-limited SaucerSwap trades, and track Hedera settlements with OneCraft Wallet.
---

# OneCraft Treasury Guard

Use Treasury Guard when an operator wants to maintain an HBAR reserve. A quote reads SaucerSwap V1 liquidity through Hedera Mirror Node. The reserve policy governs whether the agent should hold or prepare a SAUCE-to-HBAR trade.

## Install OneCraft

Use a terminal with Node.js 24, npm, and Python 3.10 or later with venv support. Run the installer, then restart Codex, Cursor, Claude Code, OpenClaw, or Hermes to load the wallet tools.

```bash
npx --yes @onecraft/wallet@latest install
```

## Check the reserve and prepare a trade

The operator configures a Hedera Testnet account, funds its fee balance with HBAR, associates SAUCE, and grants the SaucerSwap router a capped allowance. Use the operator's treasury policy for the preview. When the output is `top_up`, report the exact SAUCE spend, minimum HBAR output, fee cap, recipient, and deadline. Run `prepare` after the operator asks for a specific top-up. If the output is `hold`, report that the reserve meets its target.

```bash
npx --yes @onecraft/wallet@latest hedera-treasury quote --spend-units 1000000
npx --yes @onecraft/wallet@latest hedera-treasury preview --policy ./treasury-policy.json
npx --yes @onecraft/wallet@latest hedera-treasury prepare --policy ./treasury-policy.json
```

## Approve and reconcile

The operator installs the Hedera signing SDK from the OneCraft checkout and runs the execution command in their own interactive terminal. Hand the operator the plan ID and leave the approval phrase and hidden signing prompt to them. Keep keys out of chat. Use `status` to retrieve the saved result and HashScan link. If the result is unconfirmed, have the operator reconcile the transaction before preparing another trade for that account.

```bash
git clone https://github.com/ayushshrivastv/OneCraft.git
cd OneCraft
npm --prefix integrations/hedera/treasury-guard ci --ignore-scripts
node bin/openclaw-agent-wallet.mjs hedera-treasury execute PLAN_ID --policy /path/to/treasury-policy.json
npx --yes @onecraft/wallet@latest hedera-treasury status PLAN_ID
```

[Setup guide](https://onecraftwallet.vercel.app/how-to-use) · [Treasury Guard](https://onecraftwallet.vercel.app/wallet) · [Operator guide](https://github.com/ayushshrivastv/OneCraft/tree/main/integrations/hedera/treasury-guard)
