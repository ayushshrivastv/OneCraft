# Upgrade Compatibility

The wallet installer supports direct upgrades from older production releases.
Compatibility code is removed according to the minimum supported source
version, not according to elapsed time or a fixed number of releases.

## OneCraft naming and package migration

OneCraft is distributed as `@onecraft/wallet`. The earlier
`@agentlayer.tech/wallet` package has its own release history and `latest`
tag. A compatibility archive can be built for maintainers of that scope.
Both packages expose `wallet` and share the runtime paths, host ownership
markers, plugin IDs, MCP tools, addresses, keychain entries, and approval flow.
An installed CLI checks the scope it came from. Existing users can move to
the OneCraft release with `npx --yes @onecraft/wallet@latest update --yes`.

Build both npm archives from a version-synchronized checkout with
`npm run pack:release`. Each listing has its own package name, description,
and README. Both archives contain the same runtime files. Verify fresh
installation, direct upgrades from the supported floor and the current stable
AgentLayer release, and rollback from the exact packed candidate before publishing.
Publish the OneCraft archive first, then the matching AgentLayer archive, both
with public access. Verify registry versions and integrity and smoke-test
both public commands before deploying the website and marketplace copy.

## Supported Floor

The current regression floor is `0.1.53`. CI must keep a direct upgrade fixture
at that floor until the project explicitly raises it in release documentation.

Raising the floor requires all of the following:

- a documented migration path for users below the new floor
- upgrade fixtures for the new floor and the latest stable release
- support and telemetry evidence that the retired path is no longer material
- a release note naming the removed compatibility behavior

## Compatibility Paths

| Path | Purpose | Removal condition |
|---|---|---|
| JavaScript boot-key fallback | Updates runtimes that predate the verified Python installer resolver. | The supported floor no longer includes releases without `resolve_boot_key_for_installer`; until then, isolated CI upgrades the published `0.1.53` package to the packed candidate and verifies boot-key, sealed-bundle, wallet-file, and address identity. |
| Directory runtime-pointer migration | Converts pre-versioned `current/` directories into release entries. | The supported floor guarantees symlink-based runtime pointers. |
| OpenClaw legacy adoption | Recognizes an AgentLayer entry whose package or extension path belongs to the active runtime home. | The supported floor guarantees an `integrations.json` OpenClaw ownership entry. |
| Hermes legacy adoption | Recognizes an AgentLayer plugin installed before the ownership registry. | The supported floor guarantees an `integrations.json` Hermes ownership entry. |
| Codex legacy adoption | Recognizes a matching local marketplace registration and AgentLayer manifest. | The supported floor guarantees an `integrations.json` Codex ownership entry. |
| Claude Code legacy adoption | Recognizes the AgentLayer marketplace and plugin manifest before registry ownership. | The supported floor guarantees an `integrations.json` Claude Code ownership entry. |

## Safety Rules

Shared Kernel access is additive: personal keys and old browser records retain
their direct-connection meaning. New shared records add a fixed connection mode,
gateway origin, lease ID, expiry and encrypted session key. Never rewrite an
existing operation or approval summary to select shared access. Installation
identity is a separate encrypted `browser_identity` record; old versions ignore
it. Wallet keys and vault recipients do not change. Existing provider routes and
their authentication are preserved. The direct-upgrade floor remains `0.1.53`.
Acceptance evidence and deployment constraints are recorded in
`../docs/plans/kernel-shared-browser-plan.md`. Both published upgrade paths are required
by the stable npm publication workflow.

- Legacy adoption requires independent registration and manifest evidence.
- Unknown or externally managed integrations are never adopted automatically.
- Compatibility paths must not weaken boot-key, sealed-state, approval, or
  signing validation.
- Every retained path needs a direct-upgrade smoke test or an explicit fixture
  showing why it remains necessary.
