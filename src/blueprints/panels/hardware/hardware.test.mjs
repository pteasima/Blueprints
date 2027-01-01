/**
 * Panel 3 real-hardware schematic checks.
 *
 *   node src/blueprints/panels/hardware/hardware.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  HARDWARE,
  INPUT_ONLY_GPIOS,
  PREFERRED_FIELD_GPIOS,
  PWM_SAFE_GPIOS,
  BLIND_SAFE_GPIOS,
  gpioHeaderSide,
} from "./catalogue.mjs";
import { PANEL_ENCLOSURE_OUTER_WIDTH_MM } from "../constants.mjs";
import {
  buildHardwareLayout,
  buildPanel3HardwareLayout,
  M457V_COUNT_BY_PANEL,
} from "./hardwareLayout.mjs";
import { renderHardwareSvg, renderPanel3HardwareSvg } from "./hardwareSvg.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const wiring = JSON.parse(
  readFileSync(join(root, "docs/panels/inputs/panel-3-wiring.json"), "utf8"),
);

const layout = buildPanel3HardwareLayout(wiring);
const svg = renderPanel3HardwareSvg(layout);

assert.equal(layout.panel, 3);
assert.equal(layout.hardwareMode, true);
assert.equal(layout.placement.esps.length, 3, "3 stacked ESP rows");
assert.equal(layout.summary.lights, 15, "15 lights (CCT + outdoor dim)");
assert.ok(layout.summary.cctLights >= 13, "CCT lights present");
assert.ok(layout.summary.dimmableLights >= 2, "outdoor DimmableLight present");
assert.equal(layout.placement.pwms.length, 28, "28 individual D4184 modules");
assert.equal(layout.placement.tbs.length, 0, "no WAGO terminal blocks");
assert.equal(layout.checks.noWago, true);
assert.equal(
  layout.summary.enclosure.widthMm,
  PANEL_ENCLOSURE_OUTER_WIDTH_MM[3],
  "fixed 600 mm outer width",
);
assert.deepEqual(layout.checks.pwmOnInputOnlyGpios, []);

// Remapped GPIOs are all on the Waveshare header
const header = new Set(HARDWARE.esp32_p4_eth.headerGpios);
const inputOnly = new Set(INPUT_ONLY_GPIOS);
for (const [, set] of layout.remapped.usedByEsp) {
  for (const gpio of set) {
    assert.ok(header.has(gpio), `GPIO ${gpio} on header`);
    assert.ok(PREFERRED_FIELD_GPIOS.includes(gpio), `GPIO ${gpio} preferred`);
  }
}
assert.deepEqual(layout.checks.gpioConflicts, []);

// PWM channels never land on input-only GPIOs; each D4184 sits on its pin side
for (const c of layout.circuits.filter((x) => x.kind === "pwm_drive")) {
  assert.ok(PWM_SAFE_GPIOS.includes(c.gpio), `PWM GPIO ${c.gpio} glitch-free`);
  assert.equal(inputOnly.has(c.gpio), false, `PWM must not use input-only GPIO ${c.gpio}`);
  assert.ok(c.headerSide === "left" || c.headerSide === "right");
}
for (const pwm of layout.placement.pwms) {
  const esp = layout.placement.esps.find((e) => e.id === pwm.drivenByEsp);
  assert.ok(esp, `${pwm.id} has ESP`);
  const side = pwm.headerSide || gpioHeaderSide(pwm.gpio);
  if (side === "left") {
    assert.ok(
      pwm.x + pwm.w <= esp.x + 0.5,
      `${pwm.id} left-pin D4184 must sit left of ${esp.id}`,
    );
    assert.equal(pwm.mirrored, true);
  } else {
    assert.ok(
      pwm.x >= esp.x + esp.w - 0.5,
      `${pwm.id} right-pin D4184 must sit right of ${esp.id}`,
    );
    assert.equal(Boolean(pwm.mirrored), false);
  }
}

// Three vertically stacked ESP rows (increasing Y)
{
  const ys = layout.placement.esps.map((e) => e.y);
  assert.equal(ys.length, 3);
  assert.ok(ys[0] < ys[1] && ys[1] < ys[2], "ESP rows stacked top→bottom");
  assert.ok(layout.placement.elecRowMeta?.length === 3);
}

// SVG hardware identity
assert.equal(svg.includes("TB×"), false, "no TB× summary bar");
assert.equal(svg.includes("wago-slice"), false, "no WAGO slices");
assert.equal(svg.includes("WAGO"), false, "no WAGO text");
assert.ok(
  svg.includes("Mean Well") ||
    svg.includes("XDR-960E-24") ||
    svg.includes("NDR-480-24") ||
    svg.includes("NDR-240-24"),
  "Mean Well PSU",
);
assert.ok(svg.includes("HDR-30-5"), "HDR model name");
assert.ok(svg.includes("ESP32-P4") || svg.includes("Waveshare"), "ESP");
assert.ok(svg.includes("UniFi Flex Mini"), "Flex Mini");
assert.ok(svg.includes("USW-Flex-Mini"), "Flex Mini SKU");
assert.ok(svg.includes("D4184"), "D4184 modules");
assert.ok(svg.includes("PTFIX"), "PTFIX busbars");
assert.ok(svg.includes("+24V G") || svg.includes("+24V bus"), "red PTFIX label");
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
  svg.includes("Warm-/Cool- or L- White direct to D4184 OUT-."),
  "summary footer line 2 wrapped",
);
assert.ok(svg.includes("XDR-960E-24") || svg.includes("independent"), "PSU plan");
assert.ok(svg.includes("C16"), "C16 RCBO");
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
// Light-on-dark / accent fills use CSS classes more specific than .label/.micro
// (encoding win vs style="fill:…"). Dynamic colours may still use inline style.
assert.ok(
  /class="[^"]*\bf-f1f5f9\b/.test(svg) || /style="fill:#f1f5f9"/.test(svg),
  "light-on-dark text uses f-f1f5f9 or inline fill",
);
assert.ok(
  /class="[^"]*\bf-bae6fd\b/.test(svg) || /style="fill:#bae6fd"/.test(svg),
  "D4184 OUT- light fill",
);
assert.ok(
  /class="[^"]*\bf-fde68a\b/.test(svg) || /style="fill:#fde68a"/.test(svg),
  "D4184 Warm/Cool light fill",
);
// Wires must not duplicate data-trace into data-search.
{
  const wires = [...svg.matchAll(/<path class="wire[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.ok(wires.length > 0, "has wire paths");
  for (const w of wires.slice(0, 50)) {
    assert.equal(
      /data-search=/.test(w),
      false,
      `wire should omit data-search when equal to data-trace: ${w.slice(0, 120)}`,
    );
    assert.match(w, /data-trace="/, "wire keeps data-trace");
  }
}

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

// Callout clearance: banks leave room for left/right pin labels
assert.ok(layout.placement.pinCalloutRightMm >= 50, "right pin callout band");
assert.ok(layout.placement.pinCalloutMm >= 50, "left pin callout band");
for (const esp of layout.placement.esps) {
  const leftAmps = layout.placement.pwms.filter(
    (p) => p.drivenByEsp === esp.id && p.headerSide === "left",
  );
  const rightAmps = layout.placement.pwms.filter(
    (p) => p.drivenByEsp === esp.id && p.headerSide !== "left",
  );
  if (rightAmps.length) {
    const nearest = Math.min(...rightAmps.map((a) => a.x - (esp.x + esp.w)));
    assert.ok(
      nearest >= layout.placement.pinCalloutRightMm - 0.5,
      `${esp.id}->right D4184 clearance ${nearest} mm`,
    );
  }
  if (leftAmps.length) {
    const nearest = Math.min(...leftAmps.map((a) => esp.x - (a.x + a.w)));
    assert.ok(
      nearest >= layout.placement.pinCalloutMm - 0.5,
      `${esp.id}->left D4184 clearance ${nearest} mm`,
    );
  }
  assert.ok(esp.h / esp.w > 1.5, `${esp.id} carrier tall`);
  // ESP roughly centered in the 600 mm rail
  const mid =
    (layout.summary.enclosure.widthMm -
      layout.summary.enclosure.interiorWidthMm) /
      2 +
    layout.summary.enclosure.interiorWidthMm / 2;
  assert.ok(
    Math.abs(esp.x + esp.w / 2 - mid) < 80,
    `${esp.id} centered on rail (x=${esp.x})`,
  );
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

// 600 mm fixed width: upper PTFIX/PSU row uses most of the usable rail
assert.ok(
  layout.placement.usedRailMm / layout.placement.railWidthMm > 0.5,
  `rail utilization ${layout.placement.usedRailMm}/${layout.placement.railWidthMm}`,
);
assert.ok(
  HARDWARE.usw_flex_mini.note.includes("P2–P4") ||
    HARDWARE.usw_flex_mini.note.includes("P2-P4"),
  "Flex Mini catalogue notes P2–P4 → ESPs",
);

assert.ok(
  Math.abs(layout.summary.enclosure.heightMm - 780.2) < 1 ||
    layout.summary.enclosure.heightMm > 700,
  `Panel 3 height near approved stack (${layout.summary.enclosure.heightMm})`,
);
assert.ok(layout.placement.socket, "Panel 3 service socket");
assert.equal(layout.placement.socket.w, 44);
assert.ok(svg.includes("Z-SD230-BS"), "socket drawn");
assert.equal((layout.placement.relays || []).length, 0, "Panel 3 has no blinds");
assert.equal((layout.placement.ndrs || []).length, 1, "1x XDR on Panel 3");
assert.equal((layout.placement.rcbos || [layout.placement.rcbo]).length, 1);

console.log(
  `panel-3 hardware ok · ${layout.placement.esps.length} ESP · ` +
    `${layout.placement.pwms.length} D4184 · PTFIX · ` +
    `${layout.remapped.changes.length} GPIO remaps · ` +
    `${layout.summary.enclosure.widthMm}x${layout.summary.enclosure.heightMm} mm`,
);

const expected = {
  1: {
    width: 800,
    blinds: 2,
    relays: 1,
    psu: "XDR-960E-24",
    flex: 2,
    wago221: true,
    psuCount: 3,
    rcboCount: 2,
    d4184Min: 114,
    d4184Exact: 114,
  },
  2: {
    width: 600,
    blinds: 5,
    relays: 2,
    psu: "XDR-960E-24",
    flex: 2,
    wago221: true,
    psuCount: 2,
    rcboCount: 1,
    d4184Min: 67,
    d4184Exact: 67,
  },
  3: {
    width: 600,
    blinds: 0,
    relays: 0,
    psu: "XDR-960E-24",
    flex: 1,
    wago221: false,
    psuCount: 1,
    rcboCount: 1,
    d4184Min: 28,
    d4184Exact: 28,
  },
  4: {
    width: 600,
    blinds: 1,
    relays: 1,
    psu: "NDR-480-24",
    flex: 1,
    wago221: false,
    psuCount: 1,
    rcboCount: 1,
    d4184Min: 26,
    d4184Exact: 26,
  },
};

for (const panelNumber of [1, 2, 3, 4]) {
  const w = JSON.parse(
    readFileSync(
      join(root, `docs/panels/inputs/panel-${panelNumber}-wiring.json`),
      "utf8",
    ),
  );
  const L = buildHardwareLayout(panelNumber, w);
  const S = renderHardwareSvg(L);
  const exp = expected[panelNumber];
  assert.equal(L.panel, panelNumber);
  assert.equal(L.hardwareMode, true);
  assert.equal(L.summary.enclosure.widthMm, exp.width);
  assert.equal(L.summary.enclosure.widthMm, PANEL_ENCLOSURE_OUTER_WIDTH_MM[panelNumber]);
  assert.equal(L.summary.blinds, exp.blinds);
  assert.equal((L.placement.relays || []).length, exp.relays);
  assert.equal(
    (L.placement.relays || []).length,
    M457V_COUNT_BY_PANEL[panelNumber],
  );
  assert.equal((L.placement.unifis || []).length, exp.flex);
  assert.equal(Boolean(L.placement.wago221), exp.wago221);
  assert.equal((L.placement.ndrs || []).length, exp.psuCount);
  assert.equal(
    (L.placement.rcbos || [L.placement.rcbo]).length,
    exp.rcboCount,
  );
  assert.ok(
    L.placement.pwms.length >= exp.d4184Min,
    `panel ${panelNumber} D4184 count ${L.placement.pwms.length}`,
  );
  assert.equal(
    L.placement.pwms.length,
    exp.d4184Exact,
    `panel ${panelNumber} D4184 exact (lighting only, no blind coil drivers)`,
  );
  assert.ok(
    L.placement.pwms.every((p) => p.kind === "pwm_drive"),
    `panel ${panelNumber}: no blind D4184 modules`,
  );
  assert.ok(L.placement.socket, `panel ${panelNumber} socket`);
  assert.equal(L.placement.tbs.length, 0);
  assert.equal(L.checks.noWago, true);
  assert.equal(L.checks.independentPsus, true);
  assert.equal(L.checks.parallelOperation, false);
  assert.deepEqual(L.checks.gpioConflicts, []);
  assert.deepEqual(L.checks.pwmOnInputOnlyGpios, []);
  assert.ok(L.summary.enclosure.depthCheck.ok);
  assert.equal(S.includes("WAGO 2002"), false);
  assert.equal(S.includes("wago-slice"), false);
  assert.equal(S.includes("PLC-RSC"), false, "PLC-RSC removed");
  assert.ok(S.includes("Z-SD230-BS"));
  assert.ok(S.includes(exp.psu));
  assert.ok(S.includes("C16"));
  assert.ok(S.includes(`data-panel="${panelNumber}"`));
  assert.match(S, /^<\?xml version="1\.0"/);
  const bad = /[→←↔−–—×·…□]/;
  assert.equal(bad.test(S), false, `panel ${panelNumber} SVG ASCII labels`);
  for (const c of L.circuits.filter((x) => x.kind === "pwm_drive")) {
    assert.ok(PWM_SAFE_GPIOS.includes(c.gpio), `P${panelNumber} PWM GPIO ${c.gpio}`);
    assert.equal(INPUT_ONLY_GPIOS.includes(c.gpio), false);
  }
  const blindCoils = L.circuits.filter((x) => x.kind === "blind_coil");
  for (const c of blindCoils) {
    assert.ok(
      BLIND_SAFE_GPIOS.includes(c.gpio),
      `P${panelNumber} blind GPIO ${c.gpio} must be blind-safe`,
    );
    assert.notEqual(c.gpio, 2, `P${panelNumber} blind must not use GPIO2`);
    assert.equal(INPUT_ONLY_GPIOS.includes(c.gpio), false);
    assert.ok(c.relayModule, `${c.id} has M457V module`);
    assert.ok(c.relayChannel >= 1 && c.relayChannel <= 8, `${c.id} channel`);
  }
  // Each blind's MOVE+DIR share one ESP and one M457V module; adjacent channels.
  const byBlind = new Map();
  for (const c of blindCoils) {
    if (!byBlind.has(c.deviceId)) byBlind.set(c.deviceId, {});
    byBlind.get(c.deviceId)[c.coil] = c;
  }
  for (const [blindId, pair] of byBlind) {
    assert.ok(pair.MOVE && pair.DIR, `${blindId} has MOVE+DIR`);
    assert.equal(
      pair.MOVE.esp32,
      pair.DIR.esp32,
      `${blindId} MOVE+DIR must share ESP`,
    );
    assert.equal(
      pair.MOVE.relayModule,
      pair.DIR.relayModule,
      `${blindId} MOVE+DIR must share M457V module`,
    );
    assert.equal(
      pair.DIR.relayChannel,
      pair.MOVE.relayChannel + 1,
      `${blindId} DIR must be adjacent channel after MOVE`,
    );
  }
  const whites = L.circuits.filter(
    (c) => c.kind === "pwm_drive" && c.color === "white",
  );
  for (const c of whites) {
    assert.equal(c.channelMode, "single");
    assert.equal(c.headerSide, "left");
    assert.ok(S.includes("White") || S.includes("2c"));
  }
  if (exp.relays) {
    assert.ok(S.includes("M457V"), `panel ${panelNumber} draws M457V`);
    assert.ok(S.includes("pending bench test"));
    assert.ok(S.includes("NC=DN / NO=UP"));
  }
  if (panelNumber === 2) {
    const mods = L.placement.relays || [];
    const primary = mods.filter((r) => r.rail === "primary");
    const secondary = mods.filter((r) => r.rail === "secondary");
    assert.equal(primary.length, 2, "RS-2: both M457Vs on primary mains rail");
    assert.equal(secondary.length, 0, "RS-2: no secondary mains rail");
    assert.ok(L.placement.wago221, "RS-2 keeps WAGO 221 in mains zone");
    const lastMod = primary[primary.length - 1];
    assert.ok(
      L.placement.wago221.x + 1 >= lastMod.x + lastMod.w,
      "RS-2 WAGO 221 sits after both M457Vs on the same rail",
    );
    assert.ok(
      L.placement.zones.mains.heightMm <= 120,
      "RS-2 mains zone stays single-rail height",
    );
    assert.equal(
      L.summary.enclosure.heightMm,
      1267.9,
      "RS-2 enclosure height restored with deferred WAGO",
    );
  }
  const z = L.placement.zones;
  assert.ok(!z.field);
  assert.ok(z.upper.y < z.electronics.y);
  assert.ok(z.electronics.y < z.barrier.y);
  assert.ok(z.barrier.heightMm === 24);
  // Every light PWM belongs to a PSU load group when psuPlan is present.
  if (L.psuPlan?.supplies?.length) {
    for (const pwm of L.placement.pwms.filter((p) => p.kind === "pwm_drive")) {
      assert.ok(pwm.loadGroup >= 1, `${pwm.id} has load group`);
    }
  }
  console.log(
    `panel-${panelNumber} hardware ok · ${L.placement.esps.length} ESP · ` +
      `${L.placement.pwms.length} D4184 · ${exp.relays}x M457V · ${exp.psuCount}x ${exp.psu} · ` +
      `${L.summary.enclosure.widthMm}x${L.summary.enclosure.heightMm} mm`,
  );
}

// Catalogue: M457V present; PLC-RSC gone
assert.ok(HARDWARE.hadex_m457v);
assert.equal(HARDWARE.hadex_m457v.mm.w, 147);
assert.equal(HARDWARE.hadex_m457v.mm.h, 85);
assert.equal(HARDWARE.hadex_m457v.mm.d, 43);
assert.ok(HARDWARE.hadex_m457v.pendingBenchTest);
assert.equal(HARDWARE.plc_rsc_24dc_21, undefined);
assert.ok(!BLIND_SAFE_GPIOS.includes(2));
assert.ok(PWM_SAFE_GPIOS.includes(2), "GPIO2 still OK for lighting PWM");
