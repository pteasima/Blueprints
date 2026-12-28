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
assert.equal(layout.placement.pwms.length, 3);
assert.ok(layout.placement.tbs.length >= 20, "individual TB groups present");

// Every WAGO slice has a fullLabel with no ellipsis / truncation marker
for (const tb of layout.placement.tbs) {
  assert.ok(tb.slices?.length, `${tb.id} has slices`);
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

// SVG: no TB×N summary bars, no truncate ellipsis in labels, has WAGO slices
assert.equal(svg.includes("TB×"), false, "no TB× summary bar");
assert.equal(/\.\.\.|…/.test(svg.replace(/<!--[\s\S]*?-->/g, "")), false, "no ellipsis in SVG");
assert.ok(svg.includes("wago-slice"), "individual WAGO slices");
assert.ok(svg.includes("wago-label"), "vertical WAGO labels");
assert.ok(svg.includes("Mean Well NDR-240-24"), "NDR model name");
assert.ok(svg.includes("HDR-30-5"), "HDR model name");
assert.ok(svg.includes("Waveshare ESP32-P4-ETH"), "ESP board name");
assert.ok(svg.includes("HSF08P-P"), "PWM amp model");
assert.ok(svg.includes('data-hardware="1"'), "hardware mode flag");
assert.ok(svg.includes("zone-field"), "field WAGO zone");

// XML declaration preserved for Chromium <img> textures
assert.match(svg, /^<\?xml version="1\.0"/);

// Enclosure depth clears NDR-240-24
assert.ok(layout.summary.enclosure.depthCheck.ok, "depth clearance OK");

console.log(
  `panel-3 hardware ok · ${layout.placement.esps.length} ESP · ` +
    `${layout.placement.tbs.reduce((n, t) => n + t.slices.length, 0)} WAGO slices · ` +
    `${layout.remapped.changes.length} GPIO remaps · ` +
    `${layout.summary.enclosure.widthMm}×${layout.summary.enclosure.heightMm} mm`,
);
