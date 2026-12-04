import assert from "node:assert/strict";
import * as esbuild from "esbuild";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { wasmBinaryPlugin } from "./wasmBinaryPlugin.mjs";

const dir = join(tmpdir(), `bp-wasm-plugin-${process.pid}`);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "t.wasm"), Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]));
writeFileSync(join(dir, "in.js"), 'import w from "./t.wasm"; export default w;');

const result = await esbuild.build({
  absWorkingDir: dir,
  entryPoints: ["in.js"],
  bundle: true,
  write: false,
  format: "esm",
  plugins: [wasmBinaryPlugin()],
});
const text = result.outputFiles[0].text;
assert.ok(text.includes("atob"));
assert.ok(!text.includes("fromBase64"));
assert.ok(text.includes("AGFzbQE"));
rmSync(dir, { recursive: true, force: true });
console.log("wasmBinaryPlugin.test.mjs: ok");
