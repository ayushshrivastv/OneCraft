import assert from "node:assert/strict";
import { test } from "node:test";
import { accountPrivateKey, buildSwap, loadSdk, submitSwap } from "../src/hedera-signer.mjs";

const sdk = await loadSdk();
const plan = {
  account_id: "0.0.1001",
  path: ["0.0.1183558", "0.0.15058"],
  recipient: "0x" + "12".repeat(20),
  spend_units: "25000000",
  min_out_tinybars: "40000000",
  max_fee_tinybars: "10000000",
  audit_topic_id: "0.0.1002",
  max_audit_fee_tinybars: "10000000",
  expires_at_ms: Date.now() + 180000,
};

test("testnet signing matches the exact approved swap and both supported key types", () => {
  for (const [generate, _type] of [["generateED25519", "ED25519"], ["generateECDSA", "ECDSA_SECP256K1"]]) {
    const key = sdk.PrivateKey[generate]();
    const mirrorKey = { _type, key: key.publicKey.toStringRaw() };
    assert.equal(accountPrivateKey(sdk, key.toStringRaw(), mirrorKey).toStringRaw(), key.toStringRaw());
    assert.equal(accountPrivateKey(sdk, key.toStringDer(), mirrorKey).toStringRaw(), key.toStringRaw());
    assert.throws(() => accountPrivateKey(sdk, sdk.PrivateKey[generate]().toStringRaw(), mirrorKey), /does not match/);
  }

  const id = sdk.TransactionId.generate(sdk.AccountId.fromString(plan.account_id));
  const tx = buildSwap(sdk, plan, id);
  const calldata = Buffer.from(tx.functionParameters).toString("hex");
  const words = calldata.slice(8).match(/.{64}/g).map(word => BigInt(`0x${word}`));
  assert.equal(calldata.slice(0, 8), "18cbafe5");
  assert.deepEqual(words, [
    25000000n, 40000000n, 160n, BigInt(plan.recipient), BigInt(Math.floor(plan.expires_at_ms / 1000)),
    2n, 1183558n, 15058n,
  ]);
  assert.equal(tx.contractId.toString(), "0.0.19264");
  assert.equal(tx.regenerateTransactionId, false);
  assert.equal(tx.maxTransactionFee.toTinybars().toString(), "10000000");
});

test("submission records the transaction ID first and reports audit separately", async () => {
  let attempt;
  let auditLimit;
  let closed = false;
  const offline = {
    ...sdk,
    Client: { forTestnet: () => ({
      setOperator() { return this; },
      close() { closed = true; },
    }) },
    ContractExecuteTransaction: class extends sdk.ContractExecuteTransaction {
      async execute() {
        assert.equal(this.transactionId.toString(), attempt.transaction_id);
        return { getReceipt: async () => ({ status: sdk.Status.Success }) };
      }
    },
    TopicMessageSubmitTransaction: class extends sdk.TopicMessageSubmitTransaction {
      async execute() {
        [auditLimit] = this.getCustomFeeLimits();
        throw new Error("Synthetic network timeout");
      }
    },
  };
  const key = sdk.PrivateKey.generateED25519();
  const result = await submitSwap(offline, plan, "plan-id", key, async proof => { attempt = proof; });
  assert.equal(result.state, "confirmed");
  assert.match(result.hashscan_url, /hashscan\.io\/testnet\/transaction\/0\.0\.1001-\d+-\d+$/);
  assert.equal(result.audit.state, "unconfirmed");
  assert.equal(result.audit.topic_id, plan.audit_topic_id);
  assert.equal(auditLimit.getAccountId().toString(), plan.account_id);
  assert.deepEqual(auditLimit.getFees(), []);
  assert.ok(closed);
});
