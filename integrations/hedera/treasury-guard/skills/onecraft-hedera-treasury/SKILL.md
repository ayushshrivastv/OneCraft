---
name: onecraft-hedera-treasury
description: Preview or prepare policy-limited testnet HBAR top-ups with OneCraft Treasury Guard.
---

# OneCraft Treasury Guard

Use `node bin/openclaw-agent-wallet.mjs hedera-treasury` from the OneCraft
checkout. Ask for the local policy path if the operator uses a custom location.
Each command below uses the CLI prefix above.

1. Use `preview [--policy <path>] [--spend-units <integer>]` to check the
   reserve against the configured target and inspect the quote. Amounts are
   in SAUCE base units and HBAR tinybars.
2. Report `hold` or a policy rejection. If the user requests preparation
   after reviewing a `top_up` decision, run `prepare` with the same options.
   Share the fresh plan ID, exact spend, minimum HBAR output, fee cap, and expiry.
3. Give the operator the `execute <plan-id> [--policy <path>]` command to run
   locally. Leave the approval and private-key prompts to the operator.
   Never request keys in chat or automate the execution prompt.
4. Use `status <plan-id>` for the saved result and HashScan URL. When a
   submission is unconfirmed, report the URL so the operator can reconcile it.
