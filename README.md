# OneCraft Wallet

[![OneCraft Wallet on npm](https://img.shields.io/npm/v/%40onecraft%2Fwallet?label=npm&logo=npm&color=cb3837)](https://www.npmjs.com/package/@onecraft/wallet)
[![Hedera Treasury Guard](https://img.shields.io/badge/Hedera-Treasury%20Guard-26252b?logo=hedera&logoColor=white)](hedera-treasury/README.md)

OneCraft Wallet is a treasury workspace for AI agents and the people who operate them. Its Hedera Treasury Guard helps keep an account funded with HBAR for network fees. Treasury Guard checks the account against an operator-defined reserve and prepares a SAUCE-to-HBAR swap through SaucerSwap when the reserve falls below target. The operator reviews and signs the trade in a local terminal and can verify the result on Hedera.

[OneCraft website](https://onecraftwallet.vercel.app/) · [OneCraft Wallet on npm](https://www.npmjs.com/package/@onecraft/wallet) · [Treasury Guard operator guide](hedera-treasury/README.md)

**Terminal demo** · Swap USDC for ETH on Base inside Claude Code.

https://github.com/user-attachments/assets/55382ca2-702b-4c74-abdf-9977937cba5c

## How OneCraft uses Hedera

The Hedera testnet Mirror Node gives Treasury Guard the account's HBAR balance, canonical EVM recipient, SAUCE balance, and token allowance. If the HBAR balance already meets the configured reserve, Treasury Guard reports a hold. If the balance is below target, Treasury Guard checks that the account can cover the fees and obtains a live quote from SaucerSwap V1 for the permitted SAUCE spend. A single swap can cover part of a reserve shortfall because each trade stays under the operator's spending cap. [Hedera Mirror Node overview](https://hedera.com/learning/what-is-the-hedera-mirror-network/) · [SaucerSwap](https://www.saucerswap.finance/)

A prepared transaction records the exact SAUCE spend, the minimum HBAR output, the recipient, the fee ceiling, and the deadline. The plan expires three minutes after the quote starts. Before signing, OneCraft checks the saved plan against the policy and rechecks the live quote, reserve, balance, and allowance. SaucerSwap enforces the minimum output and deadline when the swap settles.

## Install OneCraft

Run the installer in a desktop terminal with Node.js 24, npm, and Python 3.10 or later with `venv` support. OneCraft sets up a shared local runtime for Codex, Cursor, Claude Code, OpenClaw, and Hermes. Restart the connected agent after installation so it can load the wallet tools.

```bash
npx --yes @onecraft/wallet@latest install
```

Run `npx --yes @onecraft/wallet@latest status` to see the active wallet runtime and connected hosts. Run `npx --yes @onecraft/wallet@latest doctor` to diagnose installation issues.

## Run Treasury Guard

From the OneCraft checkout, install the Treasury Guard dependencies and request a live quote for one SAUCE. The quote needs internet access and runs without an account or signing key.

```bash
cd hedera-treasury
npm ci --ignore-scripts
node bin/treasury-guard.mjs quote --spend-units 1000000
```

## Configure the Hedera treasury

Use a dedicated Hedera testnet account with HBAR for network fees and an associated SAUCE balance. Grant the SaucerSwap V1 router a token allowance sized to the trades you intend to approve. Copy the policy template, fill in your account ID, and set the reserve, spending, slippage, and fee limits. The CLI defaults to `~/.onecraft/hedera-treasury/policy.json` and accepts an explicit path through `--policy`. [Account setup and policy fields](hedera-treasury/README.md#set-the-reserve-policy)

Use `preview` to see whether the account should hold its balance or qualifies for a top-up. Use `prepare` to save an eligible swap and return the plan ID. Omitting the spend amount uses the maximum spend from the policy.

```bash
cp examples/treasury-policy.example.json ./treasury-policy.json
```

After setting `account_id` and the policy limits, run the reserve check and prepare a qualified top-up.

```bash
node bin/treasury-guard.mjs preview --policy ./treasury-policy.json
node bin/treasury-guard.mjs prepare --policy ./treasury-policy.json
```

## Connect an AI agent

An agent can connect to the OneCraft wallet through MCP over `stdio`. Run `npx --yes @onecraft/wallet@latest mcp config` to generate the client configuration. [Local MCP configuration](mcp/README.md)

## Approve, settle, and reconcile

From `hedera-treasury/`, run the prepared plan in your own interactive terminal. Replace `PLAN_ID` with the ID from `prepare` and use the same policy file. Review the terms, type the full approval phrase, and enter the account's signing key at the hidden prompt. Treasury Guard accepts a single matching Ed25519 or ECDSA account key and keeps it in memory for signing.

```bash
node bin/treasury-guard.mjs execute PLAN_ID --policy ./treasury-policy.json
node bin/treasury-guard.mjs status PLAN_ID --live
```

Treasury Guard records the transaction ID and HashScan URL before attempting submission. The status command can reconcile that ID against the Hedera Mirror Node. If the result is uncertain, check the saved status and HashScan record before preparing another trade for that account.

An operator can also set `audit_topic_id` to publish a receipt to Hedera Consensus Service after a confirmed swap. The message connects the plan ID, swap transaction ID, spend, and minimum output to a topic entry. OneCraft records the audit result separately so the confirmed swap remains identifiable even if the audit entry fails. [Hedera Consensus Service](https://hedera.com/service/consensus-service/) · [Treasury Guard operator guide](hedera-treasury/README.md)

## Update an existing wallet

Use the same operating-system user and `OPENCLAW_HOME` when updating an existing wallet installation. OneCraft uses the existing runtime location to preserve wallet addresses, encrypted state, and managed host configuration. After the update, check the active version with `status` and restart the connected agent if prompted.

```bash
npx --yes @onecraft/wallet@latest update --yes --dry-run
npx --yes @onecraft/wallet@latest update --yes
```

Use `npx --yes @onecraft/wallet@latest rollback` to switch the active runtime to its previous installed release. [Upgrade and recovery guide](agent-wallet/UPGRADE_COMPATIBILITY.md)

## Repository

The [Hedera Treasury Guard package](hedera-treasury/) contains the CLI, policy evaluator, Mirror Node client, local signer, and tests. The [wallet runtime](agent-wallet/) maintains the shared local installation and host connections. The [OneCraft website](landing/) provides the install and setup experience.

OneCraft is distributed under the [PolyForm Small Business License 1.0.0](LICENSE). Upstream attribution appears in [NOTICE.md](NOTICE.md).
