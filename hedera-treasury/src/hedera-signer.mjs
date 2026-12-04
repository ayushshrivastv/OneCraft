import { ROUTER } from "./treasury-policy.mjs";
import { evmEntity } from "./hedera-mirror-client.mjs";

export async function loadSdk() {
  try {
    return await import("@hiero-ledger/sdk");
  } catch (error) {
    if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
    throw new Error(
      "Hedera signing requires the Hiero SDK. In hedera-treasury, run npm ci --ignore-scripts.",
    );
  }
}

export function accountPrivateKey(sdk, text, publicKey) {
  let key;
  try {
    const keyText = text.trim().replace(/^0x/i, "");
    if (keyText.length === 64 && publicKey?._type === "ED25519") {
      key = sdk.PrivateKey.fromStringED25519(keyText);
    } else if (keyText.length === 64 && publicKey?._type === "ECDSA_SECP256K1") {
      key = sdk.PrivateKey.fromStringECDSA(keyText);
    } else {
      key = sdk.PrivateKey.fromStringDer(keyText);
    }
  } catch {
    throw new Error("Invalid Hedera testnet private key.");
  }
  if (!publicKey?.key || key.publicKey.toStringRaw() !== publicKey.key.toLowerCase()) {
    throw new Error("The private key does not match the testnet account's single signing key.");
  }
  return key;
}

export function buildSwap(sdk, plan, transactionId) {
  const parameters = new sdk.ContractFunctionParameters()
    .addUint256(plan.spend_units)
    .addUint256(plan.min_out_tinybars)
    .addAddressArray(plan.path.map(evmEntity))
    .addAddress(plan.recipient)
    .addUint256(Math.floor(plan.expires_at_ms / 1000));

  return new sdk.ContractExecuteTransaction()
    .setContractId(ROUTER)
    .setGas(450_000)
    .setMaxTransactionFee(sdk.Hbar.fromTinybars(plan.max_fee_tinybars))
    .setTransactionId(transactionId)
    .setTransactionValidDuration(60)
    .setRegenerateTransactionId(false)
    .setFunction("swapExactTokensForETH", parameters);
}

export function transactionProof(transactionId) {
  const id = transactionId.toString();
  return {
    transaction_id: id,
    hashscan_url: `https://hashscan.io/testnet/transaction/${id.replace(/@(\d+)\.(\d+)$/, "-$1-$2")}`,
  };
}

export async function submitSwap(sdk, plan, id, key, recordAttempt) {
  const account = sdk.AccountId.fromString(plan.account_id);
  const client = sdk.Client.forTestnet().setOperator(account, key);
  try {
    const transactionId = sdk.TransactionId.generate(account);
    const swap = buildSwap(sdk, plan, transactionId);
    const proof = transactionProof(transactionId);
    await recordAttempt(proof);
    if (Date.now() >= Math.floor(plan.expires_at_ms / 1000) * 1000) {
      return { state: "expired_before_submission", ...proof };
    }
    try {
      const response = await swap.execute(client);
      const receipt = await response.getReceipt(client);
      if (receipt.status.toString() !== "SUCCESS") {
        return { state: "failed", status: receipt.status.toString(), ...proof };
      }
    } catch (error) {
      if (error instanceof sdk.ReceiptStatusError) {
        return { state: "failed", status: error.status.toString(), ...proof };
      }
      return { state: "unconfirmed", ...proof };
    }
    const result = { state: "confirmed", ...proof };
    if (plan.audit_topic_id) result.audit = await submitAudit(sdk, client, account, plan, id, proof);
    return result;
  } finally {
    client.close();
  }
}

async function submitAudit(sdk, client, account, plan, id, swapProof) {
  const transactionId = sdk.TransactionId.generate(account);
  const proof = transactionProof(transactionId);
  const topic = { topic_id: plan.audit_topic_id, ...proof };
  try {
    const response = await new sdk.TopicMessageSubmitTransaction()
      .setTopicId(plan.audit_topic_id)
      .setMessage(JSON.stringify({
        type: "onecraft.treasury.top_up",
        plan_id: id,
        swap_transaction_id: swapProof.transaction_id,
        spend_units: plan.spend_units,
        min_out_tinybars: plan.min_out_tinybars,
      }))
      .setTransactionId(transactionId)
      .setRegenerateTransactionId(false)
      .setMaxTransactionFee(sdk.Hbar.fromTinybars(plan.max_audit_fee_tinybars))
      // A payer limit with no denominations disallows additional topic fees.
      .addCustomFeeLimit(new sdk.CustomFeeLimit({ accountId: account, fees: [] }))
      .execute(client);
    const receipt = await response.getReceipt(client);
    if (receipt.status.toString() !== "SUCCESS") {
      return { state: "failed", status: receipt.status.toString(), ...topic };
    }
    return { state: "confirmed", sequence: receipt.topicSequenceNumber.toString(), ...topic };
  } catch (error) {
    if (error instanceof sdk.ReceiptStatusError) {
      return { state: "failed", status: error.status.toString(), ...topic };
    }
    return { state: "unconfirmed", ...topic };
  }
}
