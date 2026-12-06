# OneCraft Wallet

[![npm version](https://img.shields.io/npm/v/%40onecraft%2Fwallet)](https://www.npmjs.com/package/@onecraft/wallet)
[![Node.js 24](https://img.shields.io/badge/node-24.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)

OneCraft gives AI agents a shared local wallet for payments, swaps, DeFi, and
stablecoin-funded cards. Connect Codex, Cursor, Claude Code, OpenClaw, Hermes,
or a local MCP client to the same runtime. The operator controls wallet policy,
transaction approval, and signing on their own machine.
[Product documentation](https://docs.agent-layer.tech/)

## Install

Requires Node.js 24, npm, and Python 3.10 or later with `venv` support.
Run the installer in a terminal on the machine that will run the wallet.

```bash
npx --yes @onecraft/wallet@latest install
```

The installer detects supported agent applications and can prompt you to choose
which ones to connect. Restart the connected applications after installation.
To check detection or select specific hosts, use the following commands.

```bash
npx --yes @onecraft/wallet@latest detect --json
npx --yes @onecraft/wallet@latest install --yes --hosts codex,claude-code
```

### Check the installation

```bash
npx --yes @onecraft/wallet@latest status
npx --yes @onecraft/wallet@latest doctor
```

Use `status` to check the active runtime and connected hosts, and `doctor` to
diagnose setup issues. If `wallet` is available on your path, you can run the
same commands directly.

## Update or migrate from AgentLayer

```bash
npx --yes @onecraft/wallet@latest update --yes --dry-run
npx --yes @onecraft/wallet@latest update --yes
```

The first command previews the update. The second upgrades the shared runtime
and refreshes managed hosts. If you installed via `@agentlayer.tech/wallet`,
use the same OneCraft update command against your current installation. It
uses the same `OPENCLAW_HOME` (typically `~/.openclaw`) and preserves wallet
addresses, keys, encrypted vaults, and existing host configuration.

The AgentLayer package remains a separate npm distribution. A `wallet update`
command launched from a legacy CLI follows the AgentLayer package's own
`latest` tag. For OneCraft releases, use the explicit NPX update command above.
[AgentLayer package status](https://www.npmjs.com/package/@agentlayer.tech/wallet)

Run `status` after updating and restart connected applications if it reports
`restart_required: true`. To select specific managed hosts, add
`--hosts codex,claude-code` to the update command. To switch the active
runtime back to its previous installed release, run
`npx --yes @onecraft/wallet@latest rollback`.
[Upgrade compatibility](agent-wallet/UPGRADE_COMPATIBILITY.md)

### Choose the right npm package

| Situation | Command |
| --- | --- |
| Set up OneCraft for the first time | `npx --yes @onecraft/wallet@latest install` |
| Preview an upgrade from OneCraft or AgentLayer | `npx --yes @onecraft/wallet@latest update --yes --dry-run` |
| Apply the upgrade to the active wallet runtime | `npx --yes @onecraft/wallet@latest update --yes` |
| Check the active runtime version after upgrading | `npx --yes @onecraft/wallet@latest status` |

Run the update under the same operating-system user and `OPENCLAW_HOME` as
your current wallet. The local runtime uses that home to find its encrypted
wallet files and the active release pointer. Keep recovery material offline
and review the transaction details in your agent before approving a payment.

## Connect an agent

### Universal local MCP

A client that supports MCP over `stdio` can connect to the shared local runtime.

```bash
npx --yes @onecraft/wallet@latest install --yes --runtime-only
npx --yes @onecraft/wallet@latest mcp config
```

Paste the generated JSON into your client. If the client asks for an executable
path, run `npx --yes @onecraft/wallet@latest mcp path`. The launcher uses
the active runtime under `agent-wallet-runtime/current` and applies the same
transaction policy and approval checks as the wallet plugins.

### Hosted x402 payment MCP

Clients that support remote MCP with OAuth can connect to the hosted payment
service. Sign in with Google or GitHub to use a managed Base wallet for USDC
x402 payments and basic USDC transfers on Arc. The service has its own wallet
and sign-in. [Hosted MCP endpoint](https://x402.agent-layer.tech/mcp)

For Meta Muse, open the connection page, sign in, and create a personal access
token. Enter the token in Muse's secure credential prompt. [Meta Muse setup](https://x402.agent-layer.tech/muse)

### Claude Code marketplace

```text
/plugin marketplace add lopushok9/Agent-Layer
/plugin install agent-wallet@agentlayer
```

Restart Claude Code after installing the plugin.

### ChatGPT desktop and Codex marketplace

```bash
codex plugin marketplace add lopushok9/Agent-Layer
codex plugin add agent-wallet@agentlayer
```

Restart the app, then select OneCraft Wallet from the OneCraft source in the
Plugins Directory. On first use, the plugin installs the shared local runtime
if needed. Enable one OneCraft Wallet plugin per session.

### OpenClaw plugin

```bash
openclaw plugins install clawhub:@agentlayertech/agent-wallet-plugin
```

Use the [npm installer](#install) to prepare the shared local runtime.

## Wallet capabilities

| Workflow | What an agent can do |
| --- | --- |
| Wallet | Check balances and positions and prepare transfers on supported networks, including Solana, Ethereum, and Base |
| Swaps and DeFi | Preview swaps and use supported DeFi integrations according to the active backend and network |
| x402 | Pay for supported HTTP APIs from an authorized wallet |
| Cards | Use supported stablecoin-funded card workflows |

Fund-moving operations follow the wallet's preview, preparation, and approval
flow. [Wallet runtime guide](agent-wallet/README.md)

### Optional connectors

Connectors add third-party read tools. Enabled read-only connectors appear in
OpenClaw and Codex after the host restarts. Write connectors require a separately
verified hosted execution path.

```bash
wallet connectors inspect ./connector.json
wallet connectors install ./connector.json --enable --yes
wallet connectors list
wallet connectors disable com.example.protocol
wallet connectors doctor
```

See the [connector guide](connectors/README.md) for its protocol and trust model.

### Hedera Treasury Guard

This opt-in Hedera testnet integration monitors an HBAR reserve and prepares
policy-limited SAUCE-to-HBAR swaps through SaucerSwap V1. The operator reviews
and approves the exact trade locally. Submitted swaps have a HashScan link,
and confirmed swaps can add an optional Hedera Consensus Service audit entry.
To check a live testnet quote, run the following command.

```bash
npx --yes @onecraft/wallet@latest hedera-treasury quote --spend-units 1000000
```

[Setup and operator guide](integrations/hedera/treasury-guard/README.md)

## Repository layout

| Path | Responsibility |
| --- | --- |
| [`bin/`](bin/) and [`scripts/`](scripts/) | Wallet CLI, release tooling, and distribution checks |
| [`agent-wallet/`](agent-wallet/README.md) and [`wdk-evm-wallet/`](wdk-evm-wallet/README.md) | Local wallet runtime, policy, signing, and EVM support |
| [`mcp/`](mcp/README.md) | Shared local MCP server and launch scripts |
| [`codex/`](codex/plugins/agent-wallet/README.md), [`cursor/`](cursor/plugins/agent-wallet/README.md), [`claude-code/`](claude-code/plugins/agent-wallet/README.md), [`.openclaw/`](.openclaw/extensions/agent-wallet/README.md), and [`hermes/`](hermes/plugins/agent_wallet/README.md) | Host plugins and manifests |
| [`integrations/hedera/treasury-guard/`](integrations/hedera/treasury-guard/README.md) | Hedera integration with its own source, tests, examples, and agent skill |
| [`connectors/`](connectors/README.md) and [`connector-platform/`](connector-platform/README.md) | Connector SDK, examples, and hosted connector infrastructure |
| [`x402-payment-mcp/`](x402-payment-mcp/README.md), [`provider-gateway/`](provider-gateway/README.md), and [`mcp-server/`](mcp-server/README.md) | Hosted payments, provider access, and crypto analytics services |
| [`landing/`](landing/README.md) and [`docs/`](docs/README.md) | Website, documentation site, and engineering plans |

Use lowercase, hyphenated names for new component folders and descriptive
JavaScript filenames. Keep each component's `README.md` at its root and place
new source, tests, and examples in `src/`, `tests/`, and `examples/` as the
component grows. Follow language conventions for Python modules and preserve
framework-required manifests and entry points.

### Development checks

Run these from the repository root with Node.js 24 and Python 3.10 or later.

```bash
npm run check
npm run check:release-version
npm run pack:dry-run
python3 agent-wallet/tests/smoke_build_release_bundle.py
```

Source-folder changes should update imports, package allowlists, and doc links
together. Check the npm package and release bundle before releasing a layout
change. Treat published package names, plugin IDs, installed state paths, and
deployment roots as compatibility boundaries. [Upgrade compatibility policy](agent-wallet/UPGRADE_COMPATIBILITY.md)

## Security

The local runtime keeps keys encrypted on the user's machine and applies
transaction policy and approval checks. Updates preserve wallet data and
identities. On macOS, OneCraft uses the login Keychain by default. Approve a
Keychain prompt when it follows an install or update you initiated.
Keep a secure offline copy of your recovery key.

## Related work

NEAR Omni, OneCraft's NEAR Hackathon 2026 submission, connects NEAR DeFi,
Intents, and EVM accounts through a separate MCP server.
[Project branch](https://github.com/lopushok9/Agent-Layer/tree/feat/near-omni-account) ·
[Hackathon diff](https://github.com/lopushok9/Agent-Layer/compare/pre-hackathon...hackathon-submission)

## License

OneCraft is distributed under the [PolyForm Small Business License 1.0.0](LICENSE).
See the [source attribution and required notice](NOTICE.md).
