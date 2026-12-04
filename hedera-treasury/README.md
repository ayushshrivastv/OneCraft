# OneCraft Treasury Guard for Hedera

Treasury Guard keeps a Hedera account funded for network fees. It checks the
account's HBAR balance against a reserve target and reports `hold` when the
reserve is funded. When the balance falls below target, it checks the account's
SAUCE balance and SaucerSwap allowance, quotes the SAUCE-to-HBAR trade, and
prepares an unsigned plan within the spending, slippage, and fee limits you set.
The operator approves and signs the plan in a local terminal.

## Install and read a quote

The CLI runs on Node.js 22 or later and uses Hedera testnet. Run these commands
from the root of the OneCraft checkout.

```bash
cd hedera-treasury
npm ci --ignore-scripts
node bin/treasury-guard.mjs quote --spend-units 1000000
```

The quote asks the Hedera Mirror Node to call the SaucerSwap V1 router and
returns the HBAR output in tinybars. It needs internet access and runs without
an account or signing key. One SAUCE is 1,000,000 base units and one HBAR is
100,000,000 tinybars. [Hedera Mirror Node API](https://testnet.mirrornode.hedera.com/api/v1/docs/) · [SaucerSwap deployments](https://docs.saucerswap.finance/developers/contracts)

## Set the reserve policy

Use a dedicated Hedera testnet account with HBAR for network fees and a balance
of testnet SAUCE (`0.0.1183558`). Associate the SAUCE token with the account and
grant the SaucerSwap V1 router (`0.0.19264`) an allowance limited to the amount
you are willing to spend. Treasury Guard checks the token metadata and
allowance before it prepares a top-up. The route goes through WHBAR
(`0.0.15058`), and the router delivers native HBAR to the account's EVM address.

```bash
cp examples/treasury-policy.example.json ./treasury-policy.json
```

Replace `account_id` with your account ID, then set the reserve and trading
limits. Amounts are integer strings. The default policy is
`~/.onecraft/hedera-treasury/policy.json`. Set `ONECRAFT_TREASURY_HOME` to a
directory of your choice to change where the CLI reads the default policy and
keeps plans and transaction records.

| Policy field | Purpose |
|---|---|
| `network` | Set to `hedera:testnet`. |
| `account_id` | Hedera account whose reserve is checked and funded. |
| `reserve_tinybars` | Target HBAR balance. At or above the target, Treasury Guard reports `hold`. |
| `max_spend_units` | Maximum SAUCE input per top-up, in token base units. |
| `min_receive_tinybars` | Minimum acceptable HBAR output, in tinybars. |
| `max_fee_tinybars` | Hedera transaction fee cap, in tinybars. |
| `slippage_bps` | Maximum accepted slippage, from 0 to 100 basis points. |
| `audit_topic_id` | Optional Hedera Consensus Service topic for a confirmed top-up receipt. |

## Preview and prepare a top-up

```bash
node bin/treasury-guard.mjs preview --policy ./treasury-policy.json
node bin/treasury-guard.mjs prepare --policy ./treasury-policy.json
```

Use `--spend-units` to request less than the policy maximum. A single trade can
cover part of the reserve shortfall. A qualified `prepare` saves a local plan
and returns its ID. The ID binds the recipient, amount, minimum output, fee
cap, policy, and three-minute quote deadline. Treasury Guard leaves the plan
unsigned when preparation completes.

## Approve, sign, and reconcile

Replace `PLAN_ID` with the ID from `prepare` and use the same policy file.

```bash
node bin/treasury-guard.mjs execute PLAN_ID --policy ./treasury-policy.json
node bin/treasury-guard.mjs status PLAN_ID
node bin/treasury-guard.mjs status PLAN_ID --live
```

Review the printed terms, type the full approval phrase, and enter the
account's private key at the hidden prompt. Treasury Guard accepts single-key
Ed25519 and ECDSA accounts and checks that the key matches the account. It
keeps the key in memory and rechecks the policy, HBAR balance, SAUCE balance,
allowance, quote, and deadline before submission. The router enforces the
approved minimum output and deadline.

Treasury Guard saves the Hedera transaction ID and HashScan link before
broadcasting. `status` reads the local record. `status --live` also looks up the
original transaction on the Hedera Mirror Node and reports its consensus
result when available. A `not_indexed` result can mean the mirror is still
catching up. Use the saved transaction ID to reconcile any uncertain result.
Treasury Guard blocks a second submission of the same plan.

Set `audit_topic_id` to write a receipt to Hedera Consensus Service after a
confirmed swap. Use a topic with no custom fees that the account can submit
to. Treasury Guard budgets a separate fee cap of 0.1 HBAR and records the
audit transaction alongside the swap. [Hedera Consensus Service](https://hedera.com/service/consensus-service/)

## Package layout

| Directory | Contents |
|---|---|
| [`bin/`](bin/) | CLI entry point. |
| [`src/`](src/) | Policy validation, Mirror Node reads, preparation, local signing, and HCS receipts. |
| [`examples/`](examples/) | Treasury policy template. |
| [`tests/`](tests/) | Policy, CLI, and signing checks. |

Run `npm test` from `hedera-treasury/` to check policy rules, plan storage,
the CLI entry points, and transaction construction.
