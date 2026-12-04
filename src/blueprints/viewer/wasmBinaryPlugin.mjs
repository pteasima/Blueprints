/**
 * Inline `.wasm` as a Uint8Array without `Uint8Array.fromBase64` (esbuild
 * 0.28's binary loader), so Safari / older WebViews and the offline HTML
 * export can still instantiate HomeCore.wasm (PR D).
 */
import { readFileSync } from "node:fs";

export function wasmBinaryPlugin() {
  return {
    name: "wasm-binary-atob",
    setup(build) {
      build.onLoad({ filter: /\.wasm$/ }, (args) => {
        const b64 = readFileSync(args.path).toString("base64");
        const contents = `
const _b64 = ${JSON.stringify(b64)};
const _bin = atob(_b64);
const _bytes = new Uint8Array(_bin.length);
for (let i = 0; i < _bin.length; i++) _bytes[i] = _bin.charCodeAt(i);
export default _bytes;
`;
        return { contents, loader: "js" };
      });
    },
  };
}
