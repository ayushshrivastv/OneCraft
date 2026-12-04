import { lookup, resolve4 } from "node:dns/promises";
import { Agent, request as httpsRequest } from "node:https";
import { Readable } from "node:stream";
import { integer, ROUTER, TESTNET_SAUCE, WRAPPED_HBAR } from "./treasury-policy.mjs";

const MIRROR = "https://testnet.mirrornode.hedera.com";
const GET_AMOUNTS_OUT = "d06ca61f";

const mirrorAgent = new Agent({
  keepAlive: true,
  lookup(hostname, options, callback) {
    // The public mirror can resolve via DNS when the system host lookup stalls.
    const addresses = resolve4(hostname).then(ips => ips.map(address => ({ address, family: 4 })));
    Promise.any([lookup(hostname, { all: true }), addresses]).then(results => {
      if (options.all) callback(null, results);
      else callback(null, results[0].address, results[0].family);
    }, callback);
  },
});

function fetchMirror(url, { method, headers, body, signal }) {
  return new Promise((resolve, reject) => {
    const req = httpsRequest(url, { agent: mirrorAgent, method, headers, signal }, res => {
      const status = res.statusCode;
      if (status !== 200) {
        res.resume();
        resolve({ ok: false, status });
        return;
      }
      resolve(new Response(Readable.toWeb(res), { status }));
    });
    req.once("error", reject);
    req.end(body);
  });
}

const word = (number) => BigInt(number).toString(16).padStart(64, "0");

// These testnet entities all use shard 0 and realm 0.
export function evmEntity(id) {
  return `0x${word(id.split(".")[2]).slice(-40)}`;
}

export function createMarket(fetchImpl = fetchMirror) {
  async function request(path, body, { allowMissing = false } = {}) {
    let response;
    try {
      response = await fetchImpl(`${MIRROR}${path}`, {
        method: body ? "POST" : "GET",
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10_000),
        redirect: "error",
      });
    } catch {
      throw new Error("The Hedera testnet mirror node could not be reached.");
    }
    if (allowMissing && response.status === 404) return null;
    if (!response.ok) throw new Error(`Hedera testnet mirror request failed (HTTP ${response.status}).`);
    return response.json();
  }

  return {
    async account(id) {
      const account = await request(`/api/v1/accounts/${id}`);
      if (account.account !== id || account.deleted !== false) throw new Error("Hedera testnet account is unavailable.");
      return account;
    },

    async transaction(id) {
      const parts = /^(0\.0\.[1-9]\d{0,18})@(\d{1,12})\.(\d{1,9})$/.exec(id);
      if (!parts) throw new Error("Invalid recorded Hedera transaction ID.");
      const [, account, seconds, nanos] = parts;
      const mirrorId = `${account}-${seconds}-${nanos.padStart(9, "0")}`;
      const payload = await request(`/api/v1/transactions/${mirrorId}?nonce=0&scheduled=false`, undefined, { allowMissing: true });
      if (payload === null) return { state: "not_indexed" };
      if (!Array.isArray(payload.transactions)) throw new Error("Invalid Hedera transaction response.");
      const records = payload.transactions.filter(tx => tx.transaction_id === mirrorId &&
        tx.nonce === 0 && tx.scheduled === false && tx.result !== "DUPLICATE_TRANSACTION");
      if (!records.length) return { state: "not_indexed" };
      const [tx] = records;
      if (records.length !== 1 || !/^[A-Z][A-Z_0-9]+$/.test(tx.result ?? "") ||
          !/^\d+\.\d{9}$/.test(tx.consensus_timestamp ?? "")) {
        throw new Error("Invalid Hedera consensus record.");
      }
      return {
        state: tx.result === "SUCCESS" ? "confirmed" : "failed",
        result: tx.result,
        consensus_timestamp: tx.consensus_timestamp,
      };
    },

    async quote(spend) {
      const path = [TESTNET_SAUCE, WRAPPED_HBAR].map(id => word(evmEntity(id)));
      const data = `0x${GET_AMOUNTS_OUT}${word(spend)}${word(64)}${word(2)}${path.join("")}`;
      const { result } = await request("/api/v1/contracts/call", {
        to: evmEntity(ROUTER), data, estimate: false, block: "latest",
      });
      if (!/^0x[0-9a-f]{256}$/i.test(result ?? "")) throw new Error("Invalid SaucerSwap quote response.");
      const words = result.slice(2).match(/.{64}/g).map(value => BigInt(`0x${value}`));
      const [offset, length, amountIn, amountOut] = words;
      if (offset !== 32n || length !== 2n || amountIn !== spend || amountOut <= 0n) {
        throw new Error("SaucerSwap returned an inconsistent quote.");
      }
      return integer(amountOut.toString(), "Quoted output");
    },

    async availableInput(id) {
      const [asset, tokenBalances, tokenAllowances] = await Promise.all([
        request(`/api/v1/tokens/${TESTNET_SAUCE}`),
        request(`/api/v1/accounts/${id}/tokens?token.id=${TESTNET_SAUCE}`),
        request(`/api/v1/accounts/${id}/allowances/tokens?spender.id=${ROUTER}&token.id=${TESTNET_SAUCE}`),
      ]);
      const fees = asset.custom_fees;
      if (asset.token_id !== TESTNET_SAUCE || asset.type !== "FUNGIBLE_COMMON" || asset.deleted !== false ||
          Number(asset.decimals) !== 6 || asset.fee_schedule_key !== null ||
          !["fixed_fees", "fractional_fees"].every(key => Array.isArray(fees?.[key]) && fees[key].length === 0) ||
          (fees.royalty_fees !== undefined && (!Array.isArray(fees.royalty_fees) || fees.royalty_fees.length > 0))) {
        throw new Error("Testnet SAUCE token metadata or fees do not match the supported policy.");
      }
      const balance = tokenBalances.tokens.find(token => token.token_id === TESTNET_SAUCE);
      const allowance = tokenAllowances.allowances.find(entry =>
        entry.spender === ROUTER && entry.token_id === TESTNET_SAUCE && entry.owner === id);
      return {
        balance: integer(balance?.balance ?? 0, "SAUCE balance"),
        allowance: integer(allowance?.amount ?? 0, "SaucerSwap SAUCE allowance"),
      };
    },
  };
}
