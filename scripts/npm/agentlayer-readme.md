# AgentLayer Wallet Compatibility

`@agentlayer.tech/wallet` supports existing AgentLayer Wallet installations.
It receives compatible runtime releases so installed agents can keep using
their existing wallet files, keys, and configuration.

## Update an existing installation

```bash
wallet update --yes
```

If the `wallet` command is unavailable, run the update through the legacy package.

```bash
npx --yes @agentlayer.tech/wallet@latest update --yes
```

## Use the OneCraft package

OneCraft Wallet is the current product. Both npm packages use the same local
wallet state. Existing users can update through the OneCraft package with the
following command.

```bash
npx --yes @onecraft/wallet@latest update --yes
```

See the [OneCraft Wallet listing](https://www.npmjs.com/package/@onecraft/wallet)
for new installations and documentation.
