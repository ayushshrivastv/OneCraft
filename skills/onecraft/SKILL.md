---
name: onecraft-hedera-treasury
description: Monitor an HBAR reserve, prepare policy-limited SaucerSwap trades, and track Hedera settlements with OneCraft Wallet.
---

# OneCraft Treasury Guard

Use Treasury Guard when an operator wants to maintain an HBAR reserve. A quote reads SaucerSwap V1 liquidity through Hedera Mirror Node. The reserve policy governs whether the agent should hold or prepare a SAUCE-to-HBAR trade.

## Install Treasury Guard

From the OneCraft checkout, use Node.js 22 or later and run these commands.

```bash
cd hedera-treasury
npm ci --ignore-scripts
```

## Check the reserve and prepare a trade

The operator configures a Hedera Testnet account, funds its fee balance with HBAR, associates SAUCE, and grants the SaucerSwap router a capped allowance. Use the operator's treasury policy for the preview. When the output is `top_up`, report the exact SAUCE spend, minimum HBAR output, fee cap, recipient, and deadline. Run `prepare` after the operator asks for a specific top-up. If the output is `hold`, report that the reserve meets its target.

```bash
node bin/treasury-guard.mjs quote --spend-units 1000000
node bin/treasury-guard.mjs preview --policy ./treasury-policy.json
node bin/treasury-guard.mjs prepare --policy ./treasury-policy.json
```

## Approve and reconcile

The operator reviews the plan in a local terminal and enters the approval
phrase and signing key at the prompts. Share the exact plan ID and keep keys
out of chat. Use the live status command to check the recorded transaction's
Hedera consensus result and find its HashScan link.

```bash
node bin/treasury-guard.mjs execute PLAN_ID --policy ./treasury-policy.json
node bin/treasury-guard.mjs status PLAN_ID --live
```

[Setup guide](https://onecraftwallet.vercel.app/how-to-use) · [Treasury Guard](https://onecraftwallet.vercel.app/wallet) · [Operator guide](https://github.com/ayushshrivastv/OneCraft/tree/main/hedera-treasury)
