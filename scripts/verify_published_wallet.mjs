import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const archive = process.argv[2];
if (!archive) throw new Error("Usage: node scripts/verify_published_wallet.mjs <wallet.tgz>");
const file = resolve(archive);
const manifest = JSON.parse(execFileSync("tar", ["-xOf", file, "package/package.json"], { encoding: "utf8" }));
const scopes = new Set(["@onecraft/wallet", "@agentlayer.tech/wallet"]);
if (!scopes.has(manifest.name) || !manifest.bin?.wallet) {
  throw new Error("Expected a OneCraft or AgentLayer archive that exposes the wallet command.");
}

const spec = `${manifest.name}@${manifest.version}`;
const metadata = JSON.parse(execFileSync("npm", [
  "view", spec, "version", "dist.integrity", "bin", "--json", "--prefer-online",
  "--registry=https://registry.npmjs.org/",
], { encoding: "utf8" }));
const integrity = "sha512-" + createHash("sha512").update(readFileSync(file)).digest("base64");
if (metadata.version !== manifest.version || metadata["dist.integrity"] !== integrity) {
  throw new Error(`Public npm metadata does not match the local ${spec} archive.`);
}
if (metadata.bin?.wallet?.replace(/^\.\//, "") !== manifest.bin.wallet.replace(/^\.\//, "")) {
  throw new Error(`Published ${spec} does not expose the expected wallet command.`);
}
console.log(`Verified the public archive integrity and wallet command for ${spec}.`);
