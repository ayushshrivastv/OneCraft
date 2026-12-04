import { createHash } from "node:crypto";

export const NETWORK = "hedera:testnet";
export const ROUTER = "0.0.19264";
export const WRAPPED_HBAR = "0.0.15058";
export const TESTNET_SAUCE = "0.0.1183558";
const MAX_INT64 = (1n << 63n) - 1n;
const MAX_FEE_TINYBARS = 500_000_000n;
const MAX_HCS_FEE_TINYBARS = 10_000_000n;
const QUOTE_LIFETIME_MS = 180_000;
const ENTITY_ID = /^0\.0\.[1-9]\d{0,18}$/;
const EVM_ADDRESS = /^0x[0-9a-f]{40}$/i;

export function integer(value, label, { min = 0n, max = MAX_INT64 } = {}) {
  if (typeof value === "number" && Number.isSafeInteger(value)) value = String(value);
  if (typeof value !== "string" || !/^(0|[1-9]\d{0,18})$/.test(value)) {
    throw new Error(`${label} must be a non-negative integer in smallest units.`);
  }
  const amount = BigInt(value);
  if (amount < min || amount > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return amount;
}

function entityId(value, label) {
  if (typeof value !== "string" || !ENTITY_ID.test(value)) {
    throw new Error(`${label} must be a Hedera 0.0.x ID.`);
  }
  integer(value.split(".")[2], label, { min: 1n });
  return value;
}

export function policyFromJson(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Treasury policy must be a JSON object.");
  }
  const supportedKeys = new Set([
    "network", "account_id", "reserve_tinybars", "max_spend_units", "min_receive_tinybars",
    "max_fee_tinybars", "slippage_bps", "audit_topic_id",
  ]);
  for (const key of Object.keys(input)) {
    if (!supportedKeys.has(key)) throw new Error("Unsupported treasury policy field.");
  }
  if (input.network !== NETWORK) throw new Error("Treasury Guard supports only hedera:testnet.");

  return {
    network: NETWORK,
    account_id: entityId(input.account_id, "Account ID"),
    reserve_tinybars: integer(input.reserve_tinybars, "Reserve", { min: 1n }).toString(),
    max_spend_units: integer(input.max_spend_units, "Maximum SAUCE spend", { min: 1n }).toString(),
    min_receive_tinybars: integer(input.min_receive_tinybars, "Minimum HBAR output", { min: 1n }).toString(),
    max_fee_tinybars: integer(input.max_fee_tinybars, "Maximum swap fee", {
      min: 1n, max: MAX_FEE_TINYBARS,
    }).toString(),
    slippage_bps: Number(integer(input.slippage_bps, "Slippage (bps)", { max: 100n })),
    audit_topic_id: input.audit_topic_id == null ? null : entityId(input.audit_topic_id, "Audit topic ID"),
    max_audit_fee_tinybars: input.audit_topic_id == null ? "0" : MAX_HCS_FEE_TINYBARS.toString(),
  };
}

export function digest(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function approvedSpend(policy, requested = policy.max_spend_units) {
  const spend = integer(requested, "Requested SAUCE spend", { min: 1n });
  if (spend > BigInt(policy.max_spend_units)) {
    throw new Error("Policy rejected: requested SAUCE exceeds the per-swap spending limit.");
  }
  return spend;
}

export async function preview(market, policy, requested, now = Date.now) {
  const spend = approvedSpend(policy, requested);
  const account = await market.account(policy.account_id);
  const balance = integer(account.balance?.balance, "Account HBAR balance");
  const action = {
    network: NETWORK,
    account_id: policy.account_id,
    balance_tinybars: balance.toString(),
    reserve_tinybars: policy.reserve_tinybars,
  };
  if (balance >= BigInt(policy.reserve_tinybars)) {
    return { ...action, decision: "hold", reason: "The HBAR reserve is at or above its target." };
  }
  const maximumFees = BigInt(policy.max_fee_tinybars) + BigInt(policy.max_audit_fee_tinybars);
  if (balance < maximumFees) throw new Error("Policy rejected: account balance is below the approved fee budget.");
  if (!EVM_ADDRESS.test(account.evm_address ?? "") || /^0x0{40}$/i.test(account.evm_address)) {
    throw new Error("Hedera mirror node returned no canonical recipient address.");
  }

  const quotedAt = now();
  const amountOut = await market.quote(spend);
  const minOut = amountOut * BigInt(10_000 - policy.slippage_bps) / 10_000n;
  if (minOut <= maximumFees || minOut < BigInt(policy.min_receive_tinybars)) {
    throw new Error("Policy rejected: the quote does not meet the minimum HBAR output or fee budget.");
  }
  const available = await market.availableInput(policy.account_id);
  if (available.balance < spend || available.allowance < spend) {
    throw new Error("Insufficient SAUCE balance or SaucerSwap V1 allowance on Hedera testnet.");
  }

  return {
    ...action,
    decision: "top_up",
    reason: "The HBAR reserve is below target and the live quote meets policy.",
    router_id: ROUTER,
    input_token_id: TESTNET_SAUCE,
    output_asset: "HBAR",
    path: [TESTNET_SAUCE, WRAPPED_HBAR],
    recipient: account.evm_address.toLowerCase(),
    spend_units: spend.toString(),
    quoted_out_tinybars: amountOut.toString(),
    min_out_tinybars: minOut.toString(),
    max_fee_tinybars: policy.max_fee_tinybars,
    audit_topic_id: policy.audit_topic_id,
    max_audit_fee_tinybars: policy.max_audit_fee_tinybars,
    policy_hash: digest(policy),
    quoted_at_ms: quotedAt,
    expires_at_ms: quotedAt + QUOTE_LIFETIME_MS,
  };
}

export async function verifyPrepared(market, policy, plan, id, now = Date.now) {
  if (digest(plan) !== id || plan.decision !== "top_up" || plan.policy_hash !== digest(policy)) {
    throw new Error("Prepared swap or policy has changed. Prepare a new swap.");
  }
  if (plan.network !== NETWORK || plan.router_id !== ROUTER || plan.account_id !== policy.account_id ||
      plan.reserve_tinybars !== policy.reserve_tinybars ||
      plan.input_token_id !== TESTNET_SAUCE || plan.output_asset !== "HBAR" ||
      JSON.stringify(plan.path) !== JSON.stringify([TESTNET_SAUCE, WRAPPED_HBAR]) ||
      plan.max_fee_tinybars !== policy.max_fee_tinybars || plan.audit_topic_id !== policy.audit_topic_id ||
      plan.max_audit_fee_tinybars !== policy.max_audit_fee_tinybars) {
    throw new Error("Invalid prepared Hedera transaction terms.");
  }
  const minOut = integer(plan.min_out_tinybars, "Prepared minimum output", {
    min: BigInt(policy.min_receive_tinybars),
  });
  const maximumFees = BigInt(policy.max_fee_tinybars) + BigInt(policy.max_audit_fee_tinybars);
  const quotedOut = integer(plan.quoted_out_tinybars, "Prepared quoted output");
  if (minOut <= maximumFees || minOut !== quotedOut * BigInt(10_000 - policy.slippage_bps) / 10_000n) {
    throw new Error("Prepared output does not match the policy and quote.");
  }
  if (!Number.isSafeInteger(plan.quoted_at_ms) || !Number.isSafeInteger(plan.expires_at_ms) ||
      plan.expires_at_ms !== plan.quoted_at_ms + QUOTE_LIFETIME_MS ||
      plan.quoted_at_ms > now() || plan.expires_at_ms <= now()) {
    throw new Error("Prepared quote has expired. Prepare a new swap.");
  }

  const fresh = await preview(market, policy, plan.spend_units, now);
  if (fresh.decision !== "top_up" || fresh.recipient !== plan.recipient ||
      BigInt(fresh.quoted_out_tinybars) < minOut || plan.expires_at_ms <= now()) {
    throw new Error("Treasury state or the quote has changed. Prepare a new swap.");
  }
  return fresh;
}
