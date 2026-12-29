/**
 * SHA-256 characterization for panels 1–4 hardware layout → SVG/YAML.
 *
 *   node src/blueprints/panels/hardware/hardware.golden.test.mjs
 *
 * Baselines live in panel-goldens.json (rewrite with
 * `node scripts/panel-goldens.mjs --write` only when a deliberate output
 * change is intended). Also asserts regenerate matches committed
 * docs/panels/panel-{n}.{svg,yaml}.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const script = join(root, "scripts/panel-goldens.mjs");

const result = spawnSync(process.execPath, [script, "--check", "--check-committed"], {
  cwd: root,
  encoding: "utf8",
});

if (result.status !== 0) {
  process.stderr.write(result.stdout || "");
  process.stderr.write(result.stderr || "");
}
assert.equal(result.status, 0, "panel goldens / committed SVG+YAML must match");
process.stdout.write(result.stdout || "");
console.log("hardware.golden.test.mjs: ok");
