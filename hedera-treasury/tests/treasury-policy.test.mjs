import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { runTreasuryCli } from "../src/treasury-cli.mjs";
import { digest, policyFromJson, preview, ROUTER, TESTNET_SAUCE, verifyPrepared } from "../src/treasury-policy.mjs";
import { createMarket } from "../src/hedera-mirror-client.mjs";

const input = {
  network: "hedera:testnet",
  account_id: "0.0.1001",
  reserve_tinybars: "1000000000",
  max_spend_units: "100000000",
  min_receive_tinybars: "10000000",
  max_fee_tinybars: "10000000",
  slippage_bps: 50,
};
const policy = policyFromJson(input);
const recipient = "0x" + "12".repeat(20);
const account = (balance = 50_000_000) => ({ balance: { balance }, evm_address: recipient });
const market = {
  account: async () => account(),
  quote: async () => 60_000_000n,
  availableInput: async () => ({ balance: 100_000_000n, allowance: 100_000_000n }),
};

test("unsupported networks, an oversized spend, and excessive slippage are rejected", async () => {
  assert.throws(() => policyFromJson({ ...input, network: "hedera:mainnet" }), /only hedera:testnet/);
  assert.throws(() => policyFromJson({ ...input, slippage_bps: 101 }), /Slippage/);
  await assert.rejects(preview({}, policy, "100000001"), /per-swap spending limit/);
});

test("a funded reserve holds without requesting a quote", async () => {
  const outcome = await preview({ account: async () => account(1_000_000_000) }, policy);
  assert.equal(outcome.decision, "hold");
  assert.equal(outcome.spend_units, undefined);
});

test("below-target accounts need a qualifying quote, SAUCE balance, and allowance", async () => {
  const plan = await preview(market, policy, "1000000");
  assert.equal(plan.spend_units, "1000000");
  assert.equal(plan.min_out_tinybars, "59700000");
  assert.equal(plan.recipient, recipient);
  await assert.rejects(preview({ ...market, quote: async () => 10_000_000n }, policy), /minimum HBAR output/);
  await assert.rejects(preview({
    ...market, availableInput: async () => ({ balance: 100_000_000n, allowance: 0n }),
  }, policy), /allowance/);
});

test("approval binds the policy, amount, account, recipient, quote, and deadline", async () => {
  let time = 1000;
  const clock = () => time;
  const plan = await preview(market, policy, undefined, clock);
  const id = digest(plan);
  await verifyPrepared(market, policy, plan, id, clock);
  await assert.rejects(verifyPrepared(market, policy, { ...plan, spend_units: "1" }, id, clock), /has changed/);
  const modifiedPolicy = policyFromJson({ ...input, slippage_bps: 1 });
  await assert.rejects(verifyPrepared(market, modifiedPolicy, plan, id, clock), /has changed/);
  await assert.rejects(verifyPrepared({ ...market, quote: async () => 59_000_000n }, policy, plan, id, clock), /quote has changed/);
  await assert.rejects(verifyPrepared({
    ...market, account: async () => ({ ...account(), evm_address: "0x" + "34".repeat(20) }),
  }, policy, plan, id, clock), /quote has changed/);
  time = plan.expires_at_ms;
  await assert.rejects(verifyPrepared(market, policy, plan, id, clock), /has expired/);
});

test("testnet mirror decodes the live contract response and looks up allowance by token and router", async () => {
  const routerAddress = BigInt(19264).toString(16).padStart(40, "0");
  const mockFetch = async (url, options) => {
    const { pathname, searchParams, hostname } = new URL(url);
    assert.equal(hostname, "testnet.mirrornode.hedera.com");
    assert.equal(options.redirect, "error");
    if (pathname.endsWith("/call")) {
      const call = JSON.parse(options.body);
      assert.equal(call.to, "0x" + routerAddress);
      assert.match(call.data, /^0xd06ca61f/);
      assert.equal(options.method, "POST");
      const result = [32n, 2n, 1n, 42n].map(value => value.toString(16).padStart(64, "0")).join("");
      return Response.json({ result: "0x" + result });
    }
    if (pathname === `/api/v1/tokens/${TESTNET_SAUCE}`) {
      return Response.json({ token_id: TESTNET_SAUCE, type: "FUNGIBLE_COMMON", deleted: false, decimals: "6", fee_schedule_key: null,
        custom_fees: { fixed_fees: [], fractional_fees: [] } });
    }
    assert.equal(searchParams.get("token.id"), TESTNET_SAUCE);
    if (pathname.includes("/allowances/")) {
      assert.equal(searchParams.get("spender.id"), ROUTER);
      return Response.json({ allowances: [
        { owner: "0.0.1001", spender: ROUTER, token_id: TESTNET_SAUCE, amount: 15 },
      ] });
    }
    return Response.json({ tokens: [{ token_id: TESTNET_SAUCE, balance: 20 }] });
  };
  const mirror = createMarket(mockFetch);
  assert.equal(await mirror.quote(1n), 42n);
  assert.deepEqual(await mirror.availableInput("0.0.1001"), { balance: 20n, allowance: 15n });
  await assert.rejects(mirror.quote(2n), /inconsistent quote/);
});

test("transaction lookup reconciles only the original unscheduled consensus record", async () => {
  const id = "0.0.1001@1234567890.123456789";
  const mirrorId = "0.0.1001-1234567890-123456789";
  const consensus_timestamp = "1234567891.123456789";
  const record = { transaction_id: mirrorId, nonce: 0, scheduled: false, result: "SUCCESS", consensus_timestamp };
  const mirror = createMarket(async url => {
    assert.equal(new URL(url).pathname, `/api/v1/transactions/${mirrorId}`);
    assert.equal(new URL(url).search, "?nonce=0&scheduled=false");
    return Response.json({ transactions: [
      { ...record, nonce: 1 },
      { ...record, scheduled: true },
      { ...record, result: "DUPLICATE_TRANSACTION" },
      record,
    ] });
  });
  assert.deepEqual(await mirror.transaction(id), { state: "confirmed", result: "SUCCESS", consensus_timestamp });
  const pending = createMarket(async () => new Response(null, { status: 404 }));
  assert.deepEqual(await pending.transaction(id), { state: "not_indexed" });
  const failing = createMarket(async () => Response.json({ transactions: [
    { ...record, result: "CONTRACT_REVERT_EXECUTED" },
  ] }));
  assert.deepEqual(await failing.transaction(id), { state: "failed", result: "CONTRACT_REVERT_EXECUTED", consensus_timestamp });
  await assert.rejects(mirror.transaction("../accounts"), /Invalid recorded Hedera transaction ID/);
});

test("the standalone CLI reads saved plans and requires an interactive signer", async t => {
  const home = await mkdtemp(join(tmpdir(), "onecraft-hedera-test-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const state = join(home, "hedera-treasury");
  await mkdir(state);
  await writeFile(join(state, "policy.json"), JSON.stringify(input));
  let output = "";
  const stdout = new Writable({ write(chunk, _encoding, cb) { output += chunk; cb(); } });
  assert.equal(await runTreasuryCli(["prepare", "--spend-units", "1000000"], { stateDir: state, market, stdout }), 0);
  const { plan_id: id, ...plan } = JSON.parse(output);
  assert.equal(id, digest(plan));
  assert.deepEqual(JSON.parse(await readFile(join(state, "plans", id + ".json"), "utf8")), plan);

  const standalone = fileURLToPath(new URL("../bin/treasury-guard.mjs", import.meta.url));
  const run = command => spawnSync(process.execPath, [standalone, command, id], {
    cwd: home,
    env: { ...process.env, ONECRAFT_TREASURY_HOME: state },
    encoding: "utf8",
  });
  const status = run("status");
  assert.equal(status.status, 0, status.stderr);
  assert.deepEqual(JSON.parse(status.stdout), { state: "prepared", plan_id: id });
  const execute = run("execute");
  assert.equal(execute.status, 1);
  assert.match(execute.stderr, /personal terminal/);

  const transaction_id = "0.0.1001@1234567890.123456789";
  const attempt = { state: "submission_attempted", plan_id: id, transaction_id };
  const attemptPath = join(state, "plans", id + ".attempt.json");
  await writeFile(attemptPath, JSON.stringify(attempt));
  output = "";
  const observed = { state: "confirmed", result: "SUCCESS", consensus_timestamp: "1234567891.123456789" };
  const live = { transaction: async transactionId => {
    assert.equal(transactionId, transaction_id);
    return observed;
  } };
  assert.equal(await runTreasuryCli(["status", id, "--live"], { stateDir: state, market: live, stdout }), 0);
  assert.deepEqual(JSON.parse(output), { ...attempt, mirror: observed });
  assert.deepEqual(JSON.parse(await readFile(attemptPath, "utf8")), attempt);
});
