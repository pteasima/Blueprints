/**
 * Deterministic checks for DIN-rail panel generation.
 *
 *   node src/blueprints/panels/panels.test.mjs
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  MIN_ENCLOSURE_DEPTH_MM,
  MODULE_MM,
  PANEL_ENCLOSURE_DEPTH_MM,
  PANEL_ENCLOSURE_OUTER_WIDTH_MM,
  PANEL_ENCLOSURE_WIDTH_FIXED,
  SIDE_MARGIN_MM,
} from "./constants.mjs";
import { fixturesByPanel, isCctLight, summarizeFixtures } from "./fixtures.mjs";
import { buildPanelLayout, packAmps } from "./layout.mjs";
import { renderPanelSvg } from "./svg.mjs";
import { checkBoardOnWall, hostWallId } from "./wallFit.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const require = createRequire(join(root, "src/blueprints/viewer/package.json"));
const yaml = require("js-yaml");

const ifc = JSON.parse(readFileSync(join(root, "docs/models/ground_floor.ifc.json"), "utf8"));
const cables = JSON.parse(readFileSync(join(root, "docs/models/ground_floor.cables.json"), "utf8"));
const groundFloor = yaml.load(
  readFileSync(join(root, "inputs/ground_floor/ground-floor.yaml"), "utf8"),
);
const byPanel = fixturesByPanel(ifc);

assert.equal(isCctLight("CYKY 4x1.5"), true);
assert.equal(isCctLight("CYKY 2x1.5"), false);
assert.equal(isCctLight("CYKY 2x2.5"), false);

assert.deepEqual(
  packAmps(18).map((a) => a.kind),
  ["pwm_8ch", "pwm_8ch", "pwm_4ch"],
);

for (const panelNumber of [1, 2, 3, 4]) {
  const fixtures = byPanel.get(panelNumber) || [];
  assert.ok(fixtures.length > 0, `panel ${panelNumber} has fixtures`);
  const board = (cables.boards || []).find((b) => Number(b.Panel) === panelNumber) || null;
  const layout = buildPanelLayout({ panelNumber, fixtures, board });
  const summary = summarizeFixtures(fixtures);

  assert.equal(layout.checks.allIndoorLightsWired, true, `panel ${panelNumber} lights wired`);
  assert.deepEqual(layout.checks.gpioConflicts, [], `panel ${panelNumber} GPIO conflicts`);
  assert.deepEqual(layout.checks.overlaps, [], `panel ${panelNumber} DIN overlaps`);
  assert.deepEqual(layout.checks.overflows, [], `panel ${panelNumber} rail overflows`);

  assert.equal(layout.summary.lights, summary.lights.length);
  assert.equal(layout.summary.pwmChannels, summary.pwmChannels);

  const { widthMm, heightMm, interiorWidthMm } = layout.summary.enclosure;
  if (PANEL_ENCLOSURE_WIDTH_FIXED[panelNumber]) {
    assert.equal(
      widthMm,
      PANEL_ENCLOSURE_OUTER_WIDTH_MM[panelNumber],
      `panel ${panelNumber} fixed outer width`,
    );
    assert.equal(interiorWidthMm, widthMm - 2 * SIDE_MARGIN_MM);
    assert.ok(
      layout.rail.capacityModules * MODULE_MM <= interiorWidthMm + 1e-6,
      `panel ${panelNumber} rail modules fit interior`,
    );
  } else {
    assert.equal(interiorWidthMm, layout.rail.capacityModules * MODULE_MM);
  }
  assert.ok(widthMm > interiorWidthMm, "outer width > interior");
  assert.ok(heightMm > 200, "enclosure has height");
  assert.ok(widthMm < 2000, "enclosure width sanity");
  assert.ok(heightMm < 2500, "enclosure height sanity");
  // Documented commercial widths (all four panels fixed)
  assert.equal(PANEL_ENCLOSURE_OUTER_WIDTH_MM[1], 800);
  assert.equal(PANEL_ENCLOSURE_OUTER_WIDTH_MM[2], 600);
  assert.equal(PANEL_ENCLOSURE_WIDTH_FIXED[1], true);

  // Zone-prefixed rail ids (no duplicate id="R1" across zones).
  const railIds = [
    ...layout.zones.upper.rails,
    ...layout.zones.electronics.rails,
    ...layout.zones.mains.rails,
  ].map((r) => r.id);
  assert.equal(new Set(railIds).size, railIds.length, `panel ${panelNumber} unique rail ids`);
  assert.ok(railIds.every((id) => /^(upper|elec|mains)-R\d+$/.test(id)), "rail id prefix");

  // Every light fixture id appears on some TB / amp channel.
  for (const light of summary.lights) {
    const wired = layout.groups.some(
      (g) =>
        g.lights.includes(light.fixture.id) &&
        g.terminals.some((t) => t.fixtureId === light.fixture.id),
    );
    assert.ok(wired, `panel ${panelNumber} light ${light.fixture.id} has TB`);
  }

  const svg = renderPanelSvg(layout);
  assert.match(svg, /<svg /);
  assert.match(svg, new RegExp(`data-panel="${panelNumber}"`));
  assert.match(svg, /100 mm/);
  assert.match(svg, /PROVISIONAL/);
  assert.match(svg, new RegExp(`${widthMm} mm outer width`));
  assert.match(svg, new RegExp(`${heightMm} mm outer height`));
  // Chromium rejects version="1" as an <img> source — keep the XML 1.0 decl.
  assert.match(svg, /^<\?xml version="1\.0"/);
  assert.doesNotMatch(svg, /version="1"/);
  assert.doesNotMatch(svg, /\d+\.\d{3,}/, `panel ${panelNumber} SVG has no >2 d.p. floats`);
  // Depth clearance: enclosure must fit Mean Well DIN PSU stack.
  const depthMm = layout.summary.enclosure.depthMm;
  const depthCheck = layout.summary.enclosure.depthCheck;
  assert.equal(depthMm, PANEL_ENCLOSURE_DEPTH_MM[panelNumber]);
  assert.ok(depthCheck.ok, `panel ${panelNumber} depth ${depthMm} ≥ ${MIN_ENCLOSURE_DEPTH_MM}`);
  assert.ok(depthMm >= MIN_ENCLOSURE_DEPTH_MM);
  assert.match(svg, /id="depth-profile"/);
  assert.match(svg, /Side profile/);
  assert.match(svg, new RegExp(`${depthMm} mm ≥`));
  // Unique rail element ids in the SVG.
  for (const id of railIds) {
    const re = new RegExp(`id="${id}"`, "g");
    const hits = svg.match(re) || [];
    assert.equal(hits.length, 1, `svg id ${id} appears once`);
  }

  // Generated artifacts stay in sync when present.
  // Hardware-mode panels use a different mm stack — checked in hardware.test.mjs.
  const yamlPath = join(root, `docs/panels/panel-${panelNumber}.yaml`);
  const svgPath = join(root, `docs/panels/panel-${panelNumber}.svg`);
  const yamlText = readFileSync(yamlPath, "utf8");
  const svgText = readFileSync(svgPath, "utf8");
  assert.match(yamlText, /provisional: true/);
  assert.match(yamlText, new RegExp(`panel: ${panelNumber}`));
  if (/hardwareMode:\s*true/.test(yamlText)) {
    assert.match(svgText, /data-hardware="1"/);
    assert.match(svgText, /PTFIX/);
    assert.match(svgText, /Z-SD230-BS/);
    assert.doesNotMatch(svgText, /wago-slice/);
    assert.doesNotMatch(svgText, /TB×/);
    assert.doesNotMatch(svgText, /WAGO 2002/);
  } else {
    assert.match(svgText, new RegExp(`${widthMm} mm outer width`));
  }
}

const manifest = JSON.parse(readFileSync(join(root, "docs/panels/manifest.json"), "utf8"));
assert.equal(manifest.panels.length, 4);
assert.equal(manifest.panels.filter((p) => p.placementOpen).length, 2, "panels 3+4 placement open");
// Regression (#223 dropped these): the ground-floor viewer only draws the
// panel-schematics layer for panels whose placement has an origin.
for (const id of ["panel-1", "panel-2"]) {
  const panel = manifest.panels.find((p) => p.id === id);
  const place = panel?.placement;
  assert.ok(
    Array.isArray(place?.origin) && place.origin.length === 2 && place.origin.every(Number.isFinite),
    `${id} manifest placement.origin missing: panel schematics would vanish from the viewer`,
  );
  assert.ok(!place.open && !panel.placementOpen, `${id} placement must not be open`);
  assert.ok(Number(place.widthM) > 0 && Number(place.heightM) > 0, `${id} placement size missing`);
}
assert.ok(manifest.panels[0].provisionalSize, "panel 1 size remains provisional (BOM)");
assert.match(
  String(manifest.panels[0].sizeNote || ""),
  /synced|3D board box/i,
  "sizeNote mentions synced 3D box",
);

// --- Host-wall fit & opening collision (placed boards only) ---
const wallsById = new Map((groundFloor.walls || []).map((w) => [w.id, w]));
const openings = groundFloor.openings || [];
const placedBoards = (cables.boards || []).filter((b) => b.Origin && b.Width);

assert.ok(placedBoards.length >= 2, "RS-1 and RS-2 are placed");

for (const board of placedBoards) {
  const wallId = hostWallId(board);
  assert.ok(wallId, `${board.id} has a host wall`);
  const wall = wallsById.get(wallId);
  assert.ok(wall, `${wallId} exists in ground-floor.yaml`);
  const wallOpenings = openings.filter((o) => o.VoidsElement === wallId);
  const result = checkBoardOnWall(board, wall, wallOpenings, {
    minClearanceM: 0.05,
    wallHeightM: 2.5,
  });
  assert.equal(
    result.ok,
    true,
    `${board.id} wall fit failed:\n  ${result.errors.join("\n  ")}`,
  );
}

// Explicit regression anchors from the EGM review.
const rs1 = placedBoards.find((b) => b.id === "RS-1");
const rs2 = placedBoards.find((b) => b.id === "RS-2");
const w024 = wallsById.get("W-024");
const w022 = wallsById.get("W-022");
const rs1Fit = checkBoardOnWall(
  rs1,
  w024,
  openings.filter((o) => o.VoidsElement === "W-024"),
);
const rs2Fit = checkBoardOnWall(
  rs2,
  w022,
  openings.filter((o) => o.VoidsElement === "W-022"),
);
assert.ok(rs1Fit.span.t1 <= 1.925 + 1e-6, "RS-1 ends west of OP23 AlongAxis 1.925");
assert.ok(rs2Fit.span.t0 >= 0.05 - 1e-6, "RS-2 starts east of W-022 west end with clearance");
assert.ok(rs1.Origin[0] < 17.55, "RS-1 Origin west of OP23 start x 17.55");
assert.ok(rs2.Origin[0] - rs2.Width >= 5.6875 - 1e-6, "RS-2 west edge on or inside W-022");

console.log("panels.test.mjs: ok");
