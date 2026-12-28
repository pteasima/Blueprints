/**
 * Deterministic checks for DIN-rail panel generation.
 *
 *   node src/blueprints/panels/panels.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { MODULE_MM } from "./constants.mjs";
import { fixturesByPanel, isCctLight, summarizeFixtures } from "./fixtures.mjs";
import { buildPanelLayout, packAmps } from "./layout.mjs";
import { renderPanelSvg } from "./svg.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const ifc = JSON.parse(readFileSync(join(root, "docs/models/ground_floor.ifc.json"), "utf8"));
const cables = JSON.parse(readFileSync(join(root, "docs/models/ground_floor.cables.json"), "utf8"));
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
  assert.equal(interiorWidthMm, layout.rail.capacityModules * MODULE_MM);
  assert.ok(widthMm > interiorWidthMm, "outer width > interior");
  assert.ok(heightMm > 200, "enclosure has height");
  assert.ok(widthMm < 2000, "enclosure width sanity");
  assert.ok(heightMm < 2500, "enclosure height sanity");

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

  // Generated artifacts stay in sync when present.
  const yamlPath = join(root, `docs/panels/panel-${panelNumber}.yaml`);
  const svgPath = join(root, `docs/panels/panel-${panelNumber}.svg`);
  const yamlText = readFileSync(yamlPath, "utf8");
  const svgText = readFileSync(svgPath, "utf8");
  assert.match(yamlText, /provisional: true/);
  assert.match(yamlText, new RegExp(`panel: ${panelNumber}`));
  assert.match(svgText, new RegExp(`${widthMm} mm outer width`));
}

const manifest = JSON.parse(readFileSync(join(root, "docs/panels/manifest.json"), "utf8"));
assert.equal(manifest.panels.length, 4);
assert.equal(manifest.panels.filter((p) => p.placementOpen).length, 2, "panels 3+4 placement open");
assert.ok(manifest.panels[0].provisionalSize, "panel 1 exceeds assumed 550×900");

console.log("panels.test.mjs: ok");
