export const WALLET_COMMAND = 'npx --yes @onecraft/wallet@latest'
export const INSTALL_COMMAND = `${WALLET_COMMAND} install`
export const TREASURY_COMMAND = 'node bin/treasury-guard.mjs'
export const HEDERA_QUOTE_COMMAND = `${TREASURY_COMMAND} quote --spend-units 1000000`
