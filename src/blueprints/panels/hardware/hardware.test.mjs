/**
 * Panel 3 real-hardware schematic checks.
 *
 *   node src/blueprints/panels/hardware/hardware.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { HARDWARE, PREFERRED_FIELD_GPIOS } from "./catalogue.mjs";
import { buildPanel3HardwareLayout } from "./panel3Layout.mjs";
import { renderPanel3HardwareSvg } from "./hardwareSvg.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const wiring = JSON.parse(
  readFileSync(join(root, "docs/panels/inputs/panel-3-wiring.json"), "utf8"),
);

const layout = buildPanel3HardwareLayout(wiring);
const svg = renderPanel3HardwareSvg(layout);

assert.equal(layout.panel, 3);
assert.equal(layout.hardwareMode, true);
assert.ok(layout.placement.esps.length >= 2, "at least 2 ESP boards after remap");
assert.equal(layout.summary.lights, 10, "10 CCT lights");
assert.equal(layout.placement.pwms.length, 20, "20 individual D4184 modules");
assert.equal(layout.placement.tbs.length, 10, "WAGO only for 10 light cables");
assert.ok(
  layout.summary.wagoSlices === 40,
  `40 light WAGO slices, got ${layout.summary.wagoSlices}`,
);

// Every WAGO slice has a fullLabel with no ellipsis / truncation marker
for (const tb of layout.placement.tbs) {
  assert.ok(tb.slices?.length, `${tb.id} has slices`);
  assert.equal(tb.labelDirection, "up", `${tb.id} labels exit upward`);
  for (const s of tb.slices) {
    assert.ok(s.fullLabel, `${tb.id} slice has fullLabel`);
    assert.equal(s.fullLabel.includes("…"), false, `no ellipsis in ${s.fullLabel}`);
    assert.equal(s.fullLabel.includes("..."), false, `no ... in ${s.fullLabel}`);
    assert.match(s.fullLabel, /Cable/, `cable in ${s.fullLabel}`);
  }
}

// Remapped GPIOs are all on the Waveshare header
const header = new Set(HARDWARE.esp32_p4_eth.headerGpios);
for (const [, set] of layout.remapped.usedByEsp) {
  for (const gpio of set) {
    assert.ok(header.has(gpio), `GPIO ${gpio} on header`);
    assert.ok(PREFERRED_FIELD_GPIOS.includes(gpio), `GPIO ${gpio} preferred`);
  }
}
assert.deepEqual(layout.checks.gpioConflicts, []);

// SVG: no TB×N summary bars, no truncate ellipsis, no HSF08P / Lite 8
assert.equal(svg.includes("TB×"), false, "no TB× summary bar");
assert.equal(/\.\.\.|…/.test(svg.replace(/<!--[\s\S]*?-->/g, "")), false, "no ellipsis in SVG");
assert.ok(svg.includes("wago-slice"), "individual WAGO slices");
assert.ok(svg.includes("wago-label"), "vertical WAGO labels");
assert.ok(svg.includes("Mean Well NDR-240-24"), "NDR model name");
assert.ok(svg.includes("HDR-30-5"), "HDR model name");
assert.ok(svg.includes("Waveshare ESP32-P4-ETH"), "ESP board name");
assert.ok(svg.includes("UniFi Flex Mini"), "Flex Mini");
assert.ok(svg.includes("USW-Flex-Mini"), "Flex Mini SKU");
assert.ok(svg.includes("D4184"), "D4184 modules");
assert.equal(svg.includes("HSF08P"), false, "no HSF08P-P boxes");
assert.equal(svg.includes("Lite 8 PoE"), false, "no UniFi Lite 8");
assert.equal(svg.includes("usw_lite_8"), false, "no lite-8 catalogue id in SVG");
assert.ok(svg.includes('data-hardware="1"'), "hardware mode flag");
assert.ok(svg.includes("zone-field"), "field WAGO zone");
assert.ok(svg.includes("TOP · WAGO"), "WAGO is the top zone");
assert.ok(svg.includes("BOTTOM · Mains"), "mains at bottom");

// XML declaration preserved for Chromium <img> textures
assert.match(svg, /^<\?xml version="1\.0"/);

// Enclosure depth clears NDR-240-24
assert.ok(layout.summary.enclosure.depthCheck.ok, "depth clearance OK");

// --- Catalogue: Flex Mini + D4184 + ESP board dims ---
assert.deepEqual(HARDWARE.usw_flex_mini.mm, { w: 107.2, h: 70.2, d: 21.2 });
assert.equal(HARDWARE.usw_flex_mini.ports, 5);
assert.equal(HARDWARE.usw_flex_mini.poeInPort, 1);
assert.equal(HARDWARE.usw_flex_mini.poeOutput, false);
assert.deepEqual(HARDWARE.d4184.pcbMm, { w: 34, h: 17, d: 12 });
assert.ok(HARDWARE.d4184.mm.w <= 22 && HARDWARE.d4184.mm.h <= 44);
assert.deepEqual(HARDWARE.esp32_p4_eth.datasheetMm, { length: 78, width: 21 });
assert.equal(HARDWARE.esp32_p4_eth.boardMm.w, 21, "board drawn narrow");
assert.equal(HARDWARE.esp32_p4_eth.boardMm.h, 78, "board drawn tall");
assert.ok(HARDWARE.esp32_p4_din_carrier.mm.w <= 44);
assert.ok(HARDWARE.esp32_p4_din_carrier.mm.h >= 85);

// NDR-240-24 terminal order
assert.deepEqual(HARDWARE.ndr_240_24.terminals.bottom, ["FG", "AC/N", "AC/L"]);
assert.deepEqual(HARDWARE.ndr_240_24.terminals.top, ["-V", "-V", "+V", "+V"]);
{
  const ndrChunk = svg.slice(svg.indexOf('id="P3-NDR240"'), svg.indexOf('id="P3-HDR30"'));
  assert.ok(ndrChunk.includes(">FG<"), "NDR face FG");
  assert.ok(ndrChunk.includes(">AC/N<"), "NDR face AC/N");
  assert.ok(ndrChunk.includes(">AC/L<"), "NDR face AC/L");
  assert.ok(!ndrChunk.includes(">PE<"), "NDR face uses FG not PE");
  const minus = ndrChunk.indexOf(">-V<");
  const plus = ndrChunk.indexOf(">+V<");
  assert.ok(minus >= 0 && plus > minus, "NDR TB2 −V before +V");
}

// Compact ESP→D4184 packing (no 170 mm dead gutters)
assert.ok(layout.placement.espPwmGutterMm <= 20, "tight ESP→D4184 gutter");
for (const esp of layout.placement.esps) {
  const amps = layout.placement.pwms.filter((p) => p.drivenByEsp === esp.id);
  if (!amps.length) continue;
  const nearest = Math.min(...amps.map((a) => a.x - (esp.x + esp.w)));
  assert.ok(
    nearest <= layout.placement.espPwmGutterMm + 0.5,
    `${esp.id}→D4184 gap ${nearest} mm (must be tight)`,
  );
  // ESP carrier is narrow rectangular (not nearly square)
  assert.ok(esp.h / esp.w > 1.5, `${esp.id} carrier tall: ${esp.w}×${esp.h}`);
}

// Every D4184 has the five terminals
for (const pwm of layout.placement.pwms) {
  for (const term of ["PWM", "GND", "24V+", "24V-", "OUT-"]) {
    assert.ok(
      layout.placement.ports[`${pwm.id}-${term}`],
      `${pwm.id} missing port ${term}`,
    );
  }
  assert.ok(svg.includes(`id="${pwm.id}"`), `${pwm.id} drawn`);
}

// Flex Mini ports: P1 uplink, P2+ ESPs, spare labelled
assert.ok(svg.includes("P1 PoE IN"), "Port 1 PoE IN label");
assert.ok(svg.includes("Spare"), "spare ports labelled");
for (const esp of layout.placement.esps) {
  assert.ok(esp.ethPort >= 2, `${esp.id} eth starts at P2`);
  const needle = `UniFi Flex Mini (Port ${esp.ethPort}) → Cat6 patch → ESP32-P4 #${esp.index}`;
  assert.ok(svg.includes(needle), `eth trace for ${esp.id}`);
}
assert.ok(svg.includes("ckt-eth-uplink"), "rack uplink circuit");
assert.equal(svg.includes('data-trace="ckt-eth"'), false, "no raw ckt-eth trace");

// Hybrid terminations: UTP circuits have no WAGO tbId
for (const c of layout.circuits) {
  if (c.kind === "switch" || c.kind === "contact" || c.kind === "mmwave") {
    assert.equal(c.tbId, null, `${c.id} has no WAGO`);
    assert.equal(c.directToEsp, true, `${c.id} lands on ESP`);
  }
  if (c.kind === "pwm_drive") {
    assert.ok(c.tbId, `${c.id} light still has WAGO`);
    assert.match(c.pwmModule, /^P3-D4184-/);
  }
}

// Zoning: field above upper above electronics above mains
{
  const z = layout.placement.zones;
  assert.ok(z.field.y < z.upper.y, "WAGO above networking");
  assert.ok(z.upper.y < z.electronics.y, "networking above electronics");
  assert.ok(z.electronics.y < z.barrier.y, "electronics above barrier");
  assert.ok(z.barrier.y < z.mains.y, "barrier above mains");
}

console.log(
  `panel-3 hardware ok · ${layout.placement.esps.length} ESP · ` +
    `${layout.placement.pwms.length} D4184 · ` +
    `${layout.summary.wagoSlices} WAGO slices · ` +
    `${layout.remapped.changes.length} GPIO remaps · ` +
    `${layout.summary.enclosure.widthMm}×${layout.summary.enclosure.heightMm} mm`,
);
