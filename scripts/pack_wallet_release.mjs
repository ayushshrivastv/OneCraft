#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { npmTagFor, readCanonicalVersion } from "./version_targets.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const destination = resolve(process.argv[2] ?? join(root, "dist", "npm"));
const canonical = "@onecraft/wallet";
const legacy = "@agentlayer.tech/wallet";
const scopeMetadata = new Set(["package.json", "README.md"]);

function pack(directory) {
  const [result] = JSON.parse(execFileSync(
    "npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", destination],
    { cwd: directory, encoding: "utf8" },
  ));
  return result;
}

const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const version = readCanonicalVersion(root);
if (manifest.name !== canonical || manifest.version !== version) {
  throw new Error("Expected a version-synchronized @onecraft/wallet manifest.");
}
execFileSync(process.execPath, [join(root, "scripts", "check_release_version.mjs")], {
  cwd: root, stdio: ["ignore", "ignore", "inherit"],
});
mkdirSync(destination, { recursive: true });
const staging = mkdtempSync(join(tmpdir(), "onecraft-npm-"));
try {
  const primary = pack(root);
  // Stage exactly the files selected by npm for the primary release.
  for (const { path } of primary.files) {
    const target = join(staging, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(root, path), target);
  }
  const compatibilityManifest = {
    ...manifest,
    name: legacy,
    repository: { type: "git", url: "git+https://github.com/lopushok9/Agent-Layer.git" },
    bugs: { url: "https://github.com/lopushok9/Agent-Layer/issues" },
    homepage: "https://www.agent-layer.tech/",
    description: "AgentLayer Wallet compatibility package for existing installations and updates.",
    keywords: ["agentlayer", "wallet", "compatibility", "migration"],
  };
  writeFileSync(join(staging, "package.json"), JSON.stringify(compatibilityManifest, null, 2) + "\n");
  copyFileSync(join(root, "scripts", "npm", "agentlayer-readme.md"), join(staging, "README.md"));
  const compatibility = pack(staging);
  const filePaths = result => result.files.map(file => file.path).sort().join("\n");
  if (primary.name !== canonical || compatibility.name !== legacy ||
      compatibility.version !== version || filePaths(primary) !== filePaths(compatibility) ||
      primary.integrity === compatibility.integrity) {
    throw new Error("Expected separate release artifacts with matching file coverage.");
  }
  const compatibilityFiles = new Map(compatibility.files.map(file => [file.path, file]));
  for (const { path, size, mode } of primary.files) {
    if (scopeMetadata.has(path)) continue;
    const matching = compatibilityFiles.get(path);
    if (matching.size !== size || matching.mode !== mode) {
      throw new Error(`Shared wallet file differs between release artifacts: ${path}`);
    }
  }
  console.log(JSON.stringify({
    version,
    tag: npmTagFor(version),
    packages: [primary, compatibility].map(({ name, filename, integrity }) => ({
      name, archive: join(destination, filename), integrity,
    })),
  }, null, 2));
} finally {
  rmSync(staging, { recursive: true, force: true });
}
