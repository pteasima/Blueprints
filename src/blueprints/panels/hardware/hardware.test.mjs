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
assert.equal(layout.placement.tbs.length, 0, "no WAGO terminal blocks");
assert.equal(layout.checks.noWago, true);

// Remapped GPIOs are all on the Waveshare header
const header = new Set(HARDWARE.esp32_p4_eth.headerGpios);
for (const [, set] of layout.remapped.usedByEsp) {
  for (const gpio of set) {
    assert.ok(header.has(gpio), `GPIO ${gpio} on header`);
    assert.ok(PREFERRED_FIELD_GPIOS.includes(gpio), `GPIO ${gpio} preferred`);
  }
}
assert.deepEqual(layout.checks.gpioConflicts, []);

// SVG hardware identity
assert.equal(svg.includes("TB×"), false, "no TB× summary bar");
assert.equal(svg.includes("wago-slice"), false, "no WAGO slices");
assert.equal(svg.includes("WAGO"), false, "no WAGO text");
assert.ok(svg.includes("Mean Well") || svg.includes("NDR-240-24"), "NDR");
assert.ok(svg.includes("HDR-30-5"), "HDR model name");
assert.ok(svg.includes("ESP32-P4") || svg.includes("Waveshare"), "ESP");
assert.ok(svg.includes("UniFi Flex Mini"), "Flex Mini");
assert.ok(svg.includes("USW-Flex-Mini"), "Flex Mini SKU");
assert.ok(svg.includes("D4184"), "D4184 modules");
assert.ok(svg.includes("PTFIX"), "PTFIX busbars");
assert.ok(svg.includes("+24V bus"), "red PTFIX label");
assert.ok(svg.includes("-24V") || svg.includes("GND bus"), "black PTFIX");
assert.equal(svg.includes("HSF08P"), false, "no HSF08P-P boxes");
assert.equal(svg.includes("Lite 8 PoE"), false, "no UniFi Lite 8");
assert.ok(svg.includes('data-hardware="1"'), "hardware mode flag");
assert.ok(svg.includes('id="canvas-bg"'), "explicit light canvas background");
assert.match(svg, /^<\?xml version="1\.0"/);
assert.ok(svg.includes('class="zone-pill"'), "zone labels have opaque pills");
assert.ok(
  svg.includes("No DIN field TB. +24V on red PTFIX."),
  "summary footer line 1 wrapped",
);
assert.ok(
  svg.includes("Warm-/Cool- direct to D4184 OUT-."),
  "summary footer line 2 wrapped",
);
// D4184 top row stays clear of the duct above (header breathing room)
{
  const ductBottom =
    layout.placement.zones.upper.y +
    layout.placement.zones.upper.heightMm +
    layout.placement.ductMm;
  for (const pwm of layout.placement.pwms) {
    assert.ok(
      pwm.y - 2.5 >= ductBottom + 2,
      `${pwm.id} D4184 header too close to duct (${pwm.y} vs duct ${ductBottom})`,
    );
  }
}
// Light-on-dark labels must use style= fill (CSS .label/.micro would otherwise win)
assert.ok(
  /style="fill:#fff"/.test(svg) || /style="fill:#f1f5f9"/.test(svg),
  "light-on-dark text uses inline style fill",
);
assert.match(svg, /style="fill:#bae6fd"/, "D4184 OUT- light fill");
assert.match(svg, /style="fill:#fde68a"/, "D4184 Warm/Cool light fill");

// No missing-glyph prone Unicode in SVG text content
{
  const bad = /[→←↔−–—×·…□]/;
  assert.equal(bad.test(svg), false, "no Unicode arrows/dashes/boxes in SVG");
}

// Catalogue dims
assert.deepEqual(HARDWARE.usw_flex_mini.mm, { w: 107.2, h: 70.2, d: 21.2 });
assert.deepEqual(HARDWARE.ptfix_pair.mm, { w: 72.5, h: 45.7, d: 30.9 });
assert.deepEqual(HARDWARE.ptfix_6_18.mm, { w: 56.5, h: 45.7, d: 30.9 });
assert.deepEqual(HARDWARE.ptfix_6x2_5.mm, { w: 16, h: 45.7, d: 30.9 });
assert.deepEqual(HARDWARE.d4184.pcbMm, { w: 34, h: 17, d: 12 });
assert.equal(HARDWARE.esp32_p4_eth.boardMm.w, 21);
assert.equal(HARDWARE.esp32_p4_eth.boardMm.h, 78);

assert.deepEqual(HARDWARE.ndr_240_24.terminals.bottom, ["FG", "AC/N", "AC/L"]);
assert.deepEqual(HARDWARE.ndr_240_24.terminals.top, ["-V", "-V", "+V", "+V"]);
assert.ok(layout.summary.enclosure.depthCheck.ok, "depth clearance OK");

// Right-side callout clearance: D4184 starts after ESP + right callout band
assert.ok(layout.placement.pinCalloutRightMm >= 50, "right pin callout band");
for (const esp of layout.placement.esps) {
  const amps = layout.placement.pwms.filter((p) => p.drivenByEsp === esp.id);
  if (!amps.length) continue;
  const nearest = Math.min(...amps.map((a) => a.x - (esp.x + esp.w)));
  assert.ok(
    nearest >= layout.placement.pinCalloutRightMm - 0.5,
    `${esp.id}->D4184 clearance ${nearest} mm (need right callout band)`,
  );
  assert.ok(esp.h / esp.w > 1.5, `${esp.id} carrier tall`);
}

// Every D4184 has five terminals
for (const pwm of layout.placement.pwms) {
  for (const term of ["PWM", "GND", "24V+", "24V-", "OUT-"]) {
    assert.ok(
      layout.placement.ports[`${pwm.id}-${term}`],
      `${pwm.id} missing port ${term}`,
    );
  }
}

// Flex Mini ports
assert.ok(svg.includes("P1 PoE IN"), "Port 1 PoE IN label");
for (const esp of layout.placement.esps) {
  assert.ok(esp.ethPort >= 2, `${esp.id} eth starts at P2`);
  assert.ok(
    svg.includes(`UniFi Flex Mini (Port ${esp.ethPort})`),
    `eth trace for ${esp.id}`,
  );
}

// Hybrid: no WAGO on field circuits; lights have direct return ports
for (const c of layout.circuits) {
  if (c.kind === "switch" || c.kind === "contact" || c.kind === "mmwave") {
    assert.equal(c.tbId, null, `${c.id} has no WAGO`);
    assert.equal(c.directToEsp, true);
  }
  if (c.kind === "pwm_drive") {
    assert.match(c.pwmModule, /^P3-D4184-/);
    assert.ok(c.ports?.lightReturn, `${c.id} direct light return`);
  }
}

// Zoning: upper above electronics above mains; no field WAGO zone
{
  const z = layout.placement.zones;
  assert.ok(!z.field, "no field WAGO zone");
  assert.ok(z.upper.y < z.electronics.y);
  assert.ok(z.electronics.y < z.barrier.y);
  assert.ok(z.barrier.y < z.mains.y);
}

// Enclosure should use width (not leave 65% empty) — used rail near interior
assert.ok(
  layout.placement.usedRailMm / layout.placement.railWidthMm > 0.55,
  `rail utilization ${layout.placement.usedRailMm}/${layout.placement.railWidthMm}`,
);

console.log(
  `panel-3 hardware ok · ${layout.placement.esps.length} ESP · ` +
    `${layout.placement.pwms.length} D4184 · PTFIX · ` +
    `${layout.remapped.changes.length} GPIO remaps · ` +
    `${layout.summary.enclosure.widthMm}x${layout.summary.enclosure.heightMm} mm`,
);
