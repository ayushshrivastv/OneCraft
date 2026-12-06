# OneCraft Treasury Guard

Treasury Guard is an opt-in Hedera testnet integration for OneCraft Wallet.
It checks an account's HBAR reserve and prepares a policy-limited
SAUCE-to-HBAR swap through SaucerSwap V1 when the reserve falls below target.
The policy caps each trade, so a swap may cover only part of the reserve shortfall.

## Try a live quote

Run from the OneCraft checkout with Node.js 24.

```sh
node bin/openclaw-agent-wallet.mjs hedera-treasury quote --spend-units 1000000
```

This quotes one whole testnet SAUCE. The command needs internet access to the
Hedera testnet mirror node. It requires no account, private key, or SDK install.

## Set up a testnet treasury

Use a dedicated Hedera testnet account with HBAR for fees and testnet SAUCE
(token `0.0.1183558`). Create a testnet allowance limited to your intended
SAUCE spend for the SaucerSwap V1 router `0.0.19264`. Treasury Guard checks
the allowance and the SAUCE balance before preparing a swap. It uses the
account's canonical EVM address as the HBAR recipient.

Copy the [example policy](examples/treasury-policy.example.json) to a file you control, set
`account_id`, and adjust the reserve, minimum output, and fee cap for your demo.
Set the reserve above your current HBAR balance to exercise the top-up branch.
One HBAR is 100,000,000 tinybars and one SAUCE is 1,000,000 units. Use integer
strings for amounts. Slippage is configurable from 0 to 100 basis points.
The default policy location is `~/.openclaw/hedera-treasury/policy.json`, or
`hedera-treasury/policy.json` under your `OPENCLAW_HOME`.

```sh
node bin/openclaw-agent-wallet.mjs hedera-treasury preview --policy /path/to/policy.json --spend-units 100000000
node bin/openclaw-agent-wallet.mjs hedera-treasury prepare --policy /path/to/policy.json --spend-units 100000000
```

`hold` means the HBAR balance already meets the configured reserve. When a
top-up is allowed, `prepare` writes a local plan and returns a plan ID. Plans
expire three minutes after the quote starts. Omitting `--spend-units` uses the
policy's maximum per-swap spend.

## Approve and execute

Install the opt-in signing SDK from the repository root. Run the execution command
in your own interactive terminal while the plan is valid.

```sh
(cd integrations/hedera/treasury-guard && npm ci --ignore-scripts)
node bin/openclaw-agent-wallet.mjs hedera-treasury execute PLAN_ID --policy /path/to/policy.json
node bin/openclaw-agent-wallet.mjs hedera-treasury status PLAN_ID
```

Review the printed terms, type the full approval phrase, and enter the dedicated
testnet account's private key at the hidden terminal prompt. Single-key Ed25519
and ECDSA accounts are supported. The key stays in memory for this command and
is never passed through CLI arguments or written to a plan. The command
rechecks the policy, balances, allowance, and quote before submitting. The
router enforces the approved minimum HBAR output and deadline.

A submitted plan always has a local attempt record and testnet HashScan URL.
If submission is unconfirmed, use that URL to reconcile the transaction
before preparing another swap for the same account. OneCraft will not resubmit
the same plan. If a process crashes and leaves an account lock, remove the
`<account_id>.lock` directory under the Treasury Guard state directory only
after checking the saved attempt and confirming no process is still active.

To add an HCS audit entry after a confirmed swap, add `audit_topic_id` to the
policy. Use a testnet topic with no custom fees that the signing account can submit to. Preview
includes the separate 0.1 HBAR audit fee cap. The swap and audit have separate
results, so an unsuccessful audit leaves the swap result available.

## Use from an agent

Give an agent with shell access the [Treasury Guard skill](skills/onecraft-hedera-treasury/SKILL.md)
and the policy path. The agent can review the quote, decide to hold or prepare a
top-up, and check local status. The operator runs the signing step directly
in an interactive terminal. This workflow uses dedicated testnet state under
`OPENCLAW_HOME/hedera-treasury`.

## Development

| Folder | Contents |
| --- | --- |
| [src](src/) | CLI, policy evaluator, mirror client, and signer |
| [tests](tests/) | Policy, CLI, and local signing tests |
| [examples](examples/) | Example treasury policies |
| [skills](skills/) | Agent instructions for treasury workflows |

Run the full Treasury Guard test suite from the repository root.

```sh
npm --prefix integrations/hedera/treasury-guard ci
npm --prefix integrations/hedera/treasury-guard test
```

The root `npm run check` also runs the policy and CLI tests.
