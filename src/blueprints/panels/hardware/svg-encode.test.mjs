/**
 * Characterization for the hardware SVG encoding (size + structure).
 *
 * Encoding changes (omit duplicate data-search, CSS fill classes, whitespace)
 * must keep circuit ids and searchable wire traces intact while staying under
 * the measured size ceilings from main @ 8b8b873 (pre-encode ~2.17 MB total).
 *
 *   node src/blueprints/panels/hardware/svg-encode.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHardwareLayout } from "./hardwareLayout.mjs";
import { renderHardwareSvg } from "./hardwareSvg.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

/** Raw-byte ceilings: ~1.05× the encoded sizes on this change (panel-1 ~777 KiB). */
const RAW_MAX = {
  1: 820_000,
  2: 540_000,
  3: 260_000,
  4: 245_000,
};

for (const panel of [1, 2, 3, 4]) {
  const wiring = JSON.parse(
    readFileSync(join(root, `docs/panels/inputs/panel-${panel}-wiring.json`), "utf8"),
  );
  const layout = buildHardwareLayout(panel, wiring);
  const svg = renderHardwareSvg(layout);

  assert.ok(svg.startsWith("<?xml"), `panel ${panel}: xml decl`);
  assert.ok(svg.includes(`data-panel="${panel}"`), `panel ${panel}: data-panel`);
  assert.ok(svg.length <= RAW_MAX[panel], `panel ${panel}: ${svg.length} > ${RAW_MAX[panel]}`);

  const circuits = [...svg.matchAll(/data-circuit="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(new Set(circuits).size >= 20, `panel ${panel}: enough circuits`);

  const wires = [...svg.matchAll(/<path class="wire[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.ok(wires.length > 0, `panel ${panel}: wires`);
  for (const w of wires) {
    assert.equal(/data-search=/.test(w), false, `panel ${panel}: wire omits data-search`);
    assert.match(w, /data-trace="/, `panel ${panel}: wire keeps data-trace`);
  }

  // Fill accents land as CSS classes (or a rare dynamic inline style).
  assert.ok(
    /class="[^"]*\bf-f1f5f9\b/.test(svg) || /style="fill:#f1f5f9"/.test(svg),
    `panel ${panel}: light-on-dark fill class`,
  );

  // Static fills use the shared CSS classes; no per-element inline fill
  // (the PTFIX "6" feed-in labels were the last ones, after #234).
  assert.equal(
    /style="fill:/.test(svg),
    false,
    "panel " + panel + ": inline style fill left; use textOpen/fill classes",
  );
  // PTFIX feed-in "6" labels carry the fill class for their block colour.
  const sixes = [...svg.matchAll(/<text class="micro[^"]*"[^>]*>6<\/text>/g)].map((m) => m[0]);
  assert.ok(sixes.length > 0, "panel " + panel + ": PTFIX 6 labels");
  for (const t of sixes) {
    assert.match(t, /class="micro f-(7f0000|111)"/, "panel " + panel + ": PTFIX 6 fill class: " + t);
  }

  // Committed SVG must match a fresh render (generator is the source of truth).
  const committed = readFileSync(join(root, `docs/panels/panel-${panel}.svg`), "utf8");
  assert.equal(committed, svg, `panel ${panel}: docs/panels/panel-${panel}.svg is stale; run node scripts/generate_panels.mjs`);
}

console.log("svg-encode.test.mjs: ok");
