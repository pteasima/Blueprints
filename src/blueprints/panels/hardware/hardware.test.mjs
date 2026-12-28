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

// --- EGM review blockers (PR #220) ---
// 1. NDR-240-24 terminal order matches Mean Well SPEC (not L/N/PE or +V-first)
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

// 2. ESP right-column callouts sit in the gutter, not under the PWM amp face
assert.ok(layout.placement.espPwmGutterMm >= 120, "wide ESP→PWM gutter");
assert.ok(layout.placement.pwmCalloutGapMm >= 120, "wide PWM CH callout gap");
for (const esp of layout.placement.esps) {
  const amp = layout.placement.pwms.find((p) => p.drivenByEsp === esp.id);
  if (!amp) continue;
  const gutter = amp.x - (esp.x + esp.w);
  assert.ok(
    gutter >= layout.placement.espPwmGutterMm - 0.1,
    `${esp.id}→amp gutter ${gutter} mm`,
  );
}
// Adjacent PWM amps leave a callout band so CH labels never sit under the next face
{
  const byEsp = new Map();
  for (const p of layout.placement.pwms) {
    if (!byEsp.has(p.drivenByEsp)) byEsp.set(p.drivenByEsp, []);
    byEsp.get(p.drivenByEsp).push(p);
  }
  for (const [, amps] of byEsp) {
    amps.sort((a, b) => a.x - b.x);
    for (let i = 0; i < amps.length - 1; i++) {
      const gap = amps[i + 1].x - (amps[i].x + amps[i].w);
      assert.ok(
        gap >= layout.placement.pwmCalloutGapMm - 0.1,
        `${amps[i].id}→${amps[i + 1].id} CH callout gap ${gap} mm`,
      );
    }
  }
}

// 3. HSF08P-P COM screw + V+ clear of CH7/CH8
assert.ok(svg.includes('data-port="P3-PWM1-COM"'), "PWM COM terminal");
assert.ok(svg.includes(">COM</"), "COM label drawn");
assert.ok(svg.includes('data-port="P3-PWM1-V+"'), "PWM V+ terminal");
for (const pwm of layout.placement.pwms) {
  const com = layout.placement.ports[`${pwm.id}-COM`];
  const vPlus = layout.placement.ports[`${pwm.id}-V+`];
  const ch7 = layout.placement.ports[`${pwm.id}-CH7`];
  const ch8 = layout.placement.ports[`${pwm.id}-CH8`];
  assert.ok(com, `${pwm.id} COM port`);
  assert.ok(vPlus, `${pwm.id} V+ port`);
  // V+ is on the left face; CH7/CH8 on the right — x separation must be large
  assert.ok(ch7.x - vPlus.x > 40, `${pwm.id} V+ clear of CH7 horizontally`);
  assert.ok(ch8.x - vPlus.x > 40, `${pwm.id} V+ clear of CH8 horizontally`);
  assert.ok(
    svg.includes(`data-circuit="ckt-com-${pwm.id}"`),
    `${pwm.id} COM circuit wire`,
  );
  assert.ok(
    svg.includes(`${pwm.drivenByEsp} GND → ${pwm.id} COM`),
    `${pwm.id} COM plain-English trace`,
  );
}

// 4. Ethernet patches use plain-English data-trace, never raw ckt-eth
assert.equal(svg.includes('data-trace="ckt-eth"'), false, "no raw ckt-eth trace");
assert.equal(svg.includes('data-circuit="ckt-eth"'), false, "no bare ckt-eth id");
for (const esp of layout.placement.esps) {
  const needle = `UniFi Switch Lite 8 PoE (Port ${esp.ethPort}) → Cat6 patch → ESP32-P4 #${esp.index}`;
  assert.ok(svg.includes(needle), `eth trace for ${esp.id}`);
}

console.log(
  `panel-3 hardware ok · ${layout.placement.esps.length} ESP · ` +
    `${layout.placement.tbs.reduce((n, t) => n + t.slices.length, 0)} WAGO slices · ` +
    `${layout.remapped.changes.length} GPIO remaps · ` +
    `${layout.summary.enclosure.widthMm}×${layout.summary.enclosure.heightMm} mm`,
);
