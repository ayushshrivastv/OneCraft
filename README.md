# OneCraft Wallet

[![OneCraft Wallet on npm](https://img.shields.io/npm/v/%40onecraft%2Fwallet?label=npm&logo=npm&color=cb3837)](https://www.npmjs.com/package/@onecraft/wallet)
[![Hedera Treasury Guard](https://img.shields.io/badge/Hedera-Treasury%20Guard-26252b?logo=hedera&logoColor=white)](integrations/hedera/treasury-guard/README.md)

OneCraft Wallet is a Hedera treasury workspace for AI agents and the people who operate them. Its Treasury Guard helps keep a Hedera account funded with HBAR for network fees. An agent checks the account against an operator-defined reserve, prepares a SAUCE-to-HBAR swap when the reserve falls below target, and returns the transaction terms for approval. The operator signs from a local terminal and can trace the result back to Hedera using the transaction ID.

[OneCraft website](https://onecraftwallet.vercel.app/) · [OneCraft Wallet on npm](https://www.npmjs.com/package/@onecraft/wallet) · [Treasury Guard operator guide](integrations/hedera/treasury-guard/README.md)

**Terminal demo** · Swap USDC for ETH on Base inside Claude Code.

https://github.com/user-attachments/assets/55382ca2-702b-4c74-abdf-9977937cba5c

## How OneCraft uses Hedera

The Hedera Mirror Node gives Treasury Guard the account's HBAR balance, canonical EVM recipient, SAUCE balance, and token allowance. If the HBAR balance already meets the configured reserve, the agent reports a hold. If the balance is below target, Treasury Guard checks that the account can cover the fees and obtains a live quote from SaucerSwap V1 for the permitted SAUCE spend. A single swap can cover part of a reserve shortfall because each trade stays under the operator's spending cap. [Hedera Mirror Node overview](https://hedera.com/learning/what-is-the-hedera-mirror-network/) · [SaucerSwap](https://www.saucerswap.finance/)

A prepared transaction records the exact SAUCE spend, the minimum HBAR output, the recipient, the fee ceiling, and the deadline. The plan expires three minutes after the quote starts. Before signing, OneCraft checks the saved plan against the policy and rechecks the live quote, reserve, balance, and allowance. SaucerSwap enforces the minimum output and deadline when the swap settles.

## Install OneCraft

Run the installer in a desktop terminal with Node.js 24, npm, and Python 3.10 or later with `venv` support. OneCraft sets up a shared local runtime for Codex, Cursor, Claude Code, OpenClaw, and Hermes. Restart the connected agent after installation so it can load the wallet tools.

```bash
npx --yes @onecraft/wallet@latest install
```

Start with a live quote for one SAUCE. This command reads the SaucerSwap quote through Hedera's mirror node. It requires no account configuration or signing key.

```bash
npx --yes @onecraft/wallet@latest hedera-treasury quote --spend-units 1000000
```

Run `npx --yes @onecraft/wallet@latest status` to see the active runtime and connected hosts. Run `npx --yes @onecraft/wallet@latest doctor` to diagnose installation issues.

## Configure the Hedera treasury

Use a dedicated Hedera account with HBAR for network fees and an associated SAUCE balance. Grant the SaucerSwap V1 router a token allowance sized to the trades you intend to approve. Set the account ID, HBAR reserve, maximum SAUCE spend, minimum HBAR output, maximum network fee, and slippage tolerance in the treasury policy. Set reserve and fee amounts in tinybars and SAUCE amounts in base units. The CLI reads `hedera-treasury/policy.json` under `OPENCLAW_HOME` by default and accepts an explicit path through `--policy`. [Account setup, network configuration, and policy fields](integrations/hedera/treasury-guard/README.md)

Use `preview` to see whether the account should hold its balance or qualifies for a top-up. Use `prepare` to save an eligible swap and return the plan ID. Omitting the spend amount uses the maximum spend from the policy.

```bash
npx --yes @onecraft/wallet@latest hedera-treasury preview --policy ./treasury-policy.json
npx --yes @onecraft/wallet@latest hedera-treasury prepare --policy ./treasury-policy.json
```

## Connect an AI agent

Give an agent with shell access the Treasury Guard skill and the path to the operator's policy. The agent uses the CLI to retrieve quotes, assess the reserve, prepare a top-up, and report transaction status. When a trade qualifies, it hands off the plan ID with the exact spend, minimum HBAR output, fee cap, and expiry. The operator handles the approval and signing prompts directly in their terminal. [Treasury Guard agent skill](integrations/hedera/treasury-guard/skills/onecraft-hedera-treasury/SKILL.md)

A local agent can also connect to the broader OneCraft wallet through MCP over `stdio`. Run `npx --yes @onecraft/wallet@latest mcp config` to generate the client configuration. Treasury Guard uses its dedicated CLI so the signing step stays with the treasury operator. [Local MCP configuration](mcp/README.md)

## Approve, settle, and reconcile

Install the Hedera signing SDK from the OneCraft checkout, then run the prepared plan from your own interactive terminal. Replace `PLAN_ID` with the ID from `prepare` and use the same policy file. Review the transaction terms, type the full approval phrase shown in the terminal, and enter the dedicated account's signing key at the hidden prompt. Treasury Guard accepts a single matching Ed25519 or ECDSA account key and keeps it in memory for the signing operation.

```bash
npm --prefix integrations/hedera/treasury-guard ci --ignore-scripts
node bin/openclaw-agent-wallet.mjs hedera-treasury execute PLAN_ID --policy ./treasury-policy.json
node bin/openclaw-agent-wallet.mjs hedera-treasury status PLAN_ID
```

OneCraft records the transaction ID and HashScan URL before attempting submission, so an operator can reconcile an interrupted or unconfirmed transaction. A plan with a recorded submission attempt is blocked from resubmission. If the result is uncertain, check the saved status and the HashScan record before preparing another trade for that account.

An operator can also set `audit_topic_id` to publish a receipt to Hedera Consensus Service after a confirmed swap. The message connects the plan ID, swap transaction ID, spend, and minimum output to a topic entry. OneCraft records the audit result separately so the confirmed swap remains identifiable even if the audit entry fails. Use a topic that the signing account can submit to and review the operator guide for its fee requirements. [Hedera Consensus Service](https://hedera.com/service/consensus-service/) · [Treasury Guard operator guide](integrations/hedera/treasury-guard/README.md)

## Update an existing wallet

Use the same operating-system user and `OPENCLAW_HOME` when updating an existing wallet installation. OneCraft uses the existing runtime location to preserve wallet addresses, encrypted state, and managed host configuration. After the update, check the active version with `status` and restart the connected agent if prompted.

```bash
npx --yes @onecraft/wallet@latest update --yes --dry-run
npx --yes @onecraft/wallet@latest update --yes
```

Use `npx --yes @onecraft/wallet@latest rollback` to switch the active runtime to its previous installed release. [Upgrade and recovery guide](agent-wallet/UPGRADE_COMPATIBILITY.md)

## Repository

The [Treasury Guard integration](integrations/hedera/treasury-guard/) contains the Hedera CLI, policy evaluator, mirror node client, signing logic, and agent skill. The [wallet runtime](agent-wallet/) maintains the shared local installation and host connections. The [OneCraft website](landing/) provides the install and setup experience.

OneCraft is distributed under the [PolyForm Small Business License 1.0.0](LICENSE). Upstream attribution appears in [NOTICE.md](NOTICE.md).
