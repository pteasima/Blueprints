#!/usr/bin/env node
// Home core WebAssembly pin (docs/Home.md).
//   node scripts/home_core_pin.mjs verify          Local files match pin.json; no missing or extra files.
//   node scripts/home_core_pin.mjs bump <ref>      Re-vendor the pinned artifact files from Home at <ref>
//                                                  and rewrite pin.json.
//
// bump uses `gh` (must be able to read the private pteasima/Home repo).
// verify is local-only so public CI can run it. No Home token is stored here.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = join(ROOT, "vendor", "home-core");
const PIN_PATH = join(VENDOR, "pin.json");
const PIN_NAME = "pin.json";
const ARTIFACT_DIR = "core/wasm/artifact";

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

function loadPin() {
  return JSON.parse(readFileSync(PIN_PATH, "utf8"));
}

function gh(args, { binary = false } = {}) {
  const result = spawnSync("gh", args, {
    encoding: binary ? null : "utf8",
    maxBuffer: 32 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const err = (binary ? result.stderr?.toString("utf8") : result.stderr) || "";
    throw new Error(`gh ${args.join(" ")}: exit ${result.status}${err ? `\n${err.trim()}` : ""}`);
  }
  return result.stdout;
}

function resolveRef(repo, ref) {
  const sha = gh([
    "api",
    "-H",
    "Accept: application/vnd.github.sha",
    `repos/${repo}/commits/${encodeURIComponent(ref)}`,
  ]).trim();
  if (!/^[0-9a-f]{40}$/i.test(sha)) {
    throw new Error(`could not resolve ${repo}@${ref} to a full SHA (got ${JSON.stringify(sha)})`);
  }
  return sha.toLowerCase();
}

// Contents JSON includes base64 `content` only for files under 1 MB. Larger
// files are refetched with the raw media type (GitHub's documented fallback).
function fetchArtifact(repo, ref, name) {
  const path = `repos/${repo}/contents/${ARTIFACT_DIR}/${encodeURIComponent(name)}?ref=${encodeURIComponent(ref)}`;
  const body = gh(["api", path]);
  let meta;
  try {
    meta = JSON.parse(body);
  } catch {
    throw new Error(`unexpected contents response for ${name}`);
  }
  if (typeof meta.content === "string" && meta.content.length > 0 && meta.encoding === "base64") {
    return Buffer.from(meta.content.replace(/\s+/g, ""), "base64");
  }
  return gh(["api", "-H", "Accept: application/vnd.github.raw", path], { binary: true });
}

function verify() {
  const pin = loadPin();
  const listed = new Set(Object.keys(pin.files));
  const entries = readdirSync(VENDOR, { withFileTypes: true });
  let failed = false;

  for (const name of [...listed].sort()) {
    const filePath = join(VENDOR, name);
    if (!existsSync(filePath)) {
      failed = true;
      console.log(`MISSING ${name}`);
      continue;
    }
    const hash = sha256(readFileSync(filePath));
    const expected = pin.files[name];
    const ok = hash === expected;
    if (!ok) failed = true;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} pin=${expected} local=${hash}`);
  }

  for (const entry of entries) {
    if (entry.name === PIN_NAME) continue;
    if (!entry.isFile()) {
      failed = true;
      console.log(`EXTRA ${entry.name}/`);
      continue;
    }
    if (!listed.has(entry.name)) {
      failed = true;
      console.log(`EXTRA ${entry.name}`);
    }
  }

  if (failed) process.exit(1);
}

function bump(ref) {
  const pin = loadPin();
  const repo = pin.repo;
  if (!repo) throw new Error("pin.json is missing repo");
  const names = Object.keys(pin.files);
  if (names.length === 0) throw new Error("pin.json has no files to vendor");
  const fullRef = resolveRef(repo, ref);
  const files = {};
  for (const name of names) {
    const data = fetchArtifact(repo, fullRef, name);
    writeFileSync(join(VENDOR, name), data);
    files[name] = sha256(data);
    console.log(`wrote ${name} (${data.length} bytes, sha256 ${files[name]})`);
  }
  writeFileSync(PIN_PATH, `${JSON.stringify({ repo, ref: fullRef, files }, null, 2)}\n`);
  console.log(`pinned ${repo}@${fullRef}`);
}

const [command, arg] = process.argv.slice(2);
if (command === "verify") verify();
else if (command === "bump" && arg) bump(arg);
else {
  console.error("usage: home_core_pin.mjs verify | bump <ref>");
  process.exit(2);
}
