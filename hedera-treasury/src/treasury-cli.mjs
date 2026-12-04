import { mkdir, readFile, rmdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { parseArgs } from "node:util";
import { digest, integer, NETWORK, policyFromJson, preview, TESTNET_SAUCE, verifyPrepared } from "./treasury-policy.mjs";
import { createMarket } from "./hedera-mirror-client.mjs";

const help = (command, state) => `OneCraft Treasury Guard (Hedera testnet)

Usage:
  ${command} quote [--spend-units <integer>]
  ${command} preview [--policy <file>] [--spend-units <integer>]
  ${command} prepare [--policy <file>] [--spend-units <integer>]
  ${command} execute <plan-id> [--policy <file>]
  ${command} status <plan-id> [--live]

Default policy: ${join(state, "policy.json")}
One SAUCE is 1000000 units. One HBAR is 100000000 tinybars.
Execution requires interactive approval and a testnet key.
Pass --live to read the submitted transaction's outcome from the Mirror Node.`;

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function readOptionalJson(file) {
  try {
    return await readJson(file);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return null;
  }
}

function writeNewJson(path, value) {
  return writeFile(path, JSON.stringify(value, null, 2) + "\n", { flag: "wx", mode: 0o600 });
}

async function prompt(label, { hidden = false } = {}) {
  const output = hidden
    ? new Writable({ write(_chunk, _encoding, done) { done(); } })
    : process.stderr;
  const terminal = createInterface({ input: process.stdin, output, terminal: true });
  const controller = new AbortController();
  const cancel = () => controller.abort();
  terminal.once("SIGINT", cancel);
  terminal.once("close", cancel);
  if (hidden) process.stderr.write(label);
  try {
    return await terminal.question(hidden ? "" : label, { signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Treasury approval cancelled.");
    throw error;
  } finally {
    terminal.close();
    if (hidden) process.stderr.write("\n");
  }
}

async function execute({ state, files, policyPath, policy, market, planId, stderr }) {
  if (!process.stdin.isTTY || !process.stderr.isTTY) {
    throw new Error("Open a personal terminal to approve and execute this testnet swap.");
  }
  if (await readOptionalJson(files.attempt)) {
    throw new Error("This plan already has a submission attempt. Check its status before preparing another swap.");
  }
  const plan = await readJson(files.plan);
  await verifyPrepared(market, policy, plan, planId);
  const { loadSdk, accountPrivateKey, submitSwap } = await import("./hedera-signer.mjs");
  const sdk = await loadSdk();
  stderr.write(`Approve this exact Hedera testnet swap\n${JSON.stringify(plan, null, 2)}\n`);
  const answer = await prompt(`Type approve ${planId} to continue: `);
  if (answer !== `approve ${planId}`) throw new Error("Treasury approval cancelled.");

  const { key: accountKey } = await market.account(policy.account_id);
  const privateKey = accountPrivateKey(sdk, await prompt("Hedera testnet private key (hidden): ", { hidden: true }), accountKey);
  const lock = join(state, `${policy.account_id}.lock`);
  try {
    await mkdir(lock, { mode: 0o700 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error("A treasury execution is already in progress for this account. Check its status before proceeding.");
  }
  try {
    if (await readOptionalJson(files.attempt)) {
      throw new Error("This plan already has a submission attempt. Check its status.");
    }
    const currentPolicy = policyFromJson(await readJson(policyPath));
    await verifyPrepared(market, currentPolicy, plan, planId);
    const result = await submitSwap(sdk, plan, planId, privateKey, proof =>
      writeNewJson(files.attempt, { state: "submission_attempted", plan_id: planId, ...proof }));
    const outcome = { plan_id: planId, ...result };
    await writeNewJson(files.result, outcome);
    return outcome;
  } finally {
    await rmdir(lock);
  }
}

export async function runTreasuryCli(args, {
  stateDir = resolve(process.env.ONECRAFT_TREASURY_HOME || join(homedir(), ".onecraft", "hedera-treasury")),
  commandName = "onecraft-treasury",
  market = createMarket(),
  stdout = process.stdout,
  stderr = process.stderr,
} = {}) {
  const print = value => new Promise(resolve => {
    stdout.write(typeof value === "string" ? value + "\n" : JSON.stringify(value, null, 2) + "\n", resolve);
  });
  try {
    if (!args.length || args.includes("--help") || args[0] === "help" || args.includes("-h")) {
      await print(help(commandName, stateDir));
      return 0;
    }
    const [command, ...flags] = args;
    const policyCommand = ["preview", "prepare", "execute"].includes(command);
    const requiresId = ["execute", "status"].includes(command);
    if (!policyCommand && !requiresId && command !== "quote") throw new Error("Unknown treasury command. See --help.");
    const options = {};
    if (policyCommand) options.policy = { type: "string" };
    if (["quote", "preview", "prepare"].includes(command)) options["spend-units"] = { type: "string" };
    if (command === "status") options.live = { type: "boolean" };
    const { positionals, values } = parseArgs({ args: flags, allowPositionals: requiresId, options });
    if (requiresId && (positionals.length !== 1 || !/^[0-9a-f]{64}$/.test(positionals[0]))) {
      throw new Error("Provide a valid prepared plan ID.");
    }

    const requested = values["spend-units"];
    if (command === "quote") {
      const spend = integer(requested ?? "1000000", "Requested SAUCE spend", { min: 1n });
      await print({
        network: NETWORK,
        input_token_id: TESTNET_SAUCE,
        output_asset: "HBAR",
        spend_units: spend.toString(),
        quoted_out_tinybars: (await market.quote(spend)).toString(),
      });
      return 0;
    }

    const state = stateDir;
    const plans = join(state, "plans");
    const [planId] = positionals;
    const files = {
      plan: join(plans, `${planId}.json`),
      attempt: join(plans, `${planId}.attempt.json`),
      result: join(plans, `${planId}.result.json`),
    };
    if (command === "status") {
      const record = await readOptionalJson(files.result) ?? await readOptionalJson(files.attempt);
      if (!record) {
        await readJson(files.plan);
        await print({ state: "prepared", plan_id: planId });
      } else if (values.live && record.transaction_id && record.state !== "expired_before_submission") {
        await print({ ...record, mirror: await market.transaction(record.transaction_id) });
      } else {
        await print(record);
      }
      return 0;
    }

    const policyPath = values.policy ?? join(state, "policy.json");
    const policy = policyFromJson(await readJson(policyPath));
    if (command === "execute") {
      const outcome = await execute({ state, files, policyPath, policy, market, planId, stderr });
      await print(outcome);
      return outcome.state === "confirmed" ? 0 : 1;
    }

    const plan = await preview(market, policy, requested);
    if (command === "prepare" && plan.decision === "top_up") {
      const id = digest(plan);
      await mkdir(plans, { recursive: true, mode: 0o700 });
      await writeNewJson(join(plans, `${id}.json`), plan);
      await print({ ...plan, plan_id: id });
    } else {
      await print(plan);
    }
    return 0;
  } catch (error) {
    const message = error.code === "ENOENT"
      ? `Treasury policy or plan file was not found. See ${commandName} --help.`
      : error.message;
    await new Promise(resolve => stderr.write(message + "\n", resolve));
    return 1;
  }
}
