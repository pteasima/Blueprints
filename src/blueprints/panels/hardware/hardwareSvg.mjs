/**
 * Real-hardware Panel 3 SVG — 1 user unit = 1 mm.
 * ASCII-only labels (no Unicode arrows/dashes) so CairoSVG PNG never shows
 * missing-glyph boxes. Explicit light background for opaque exports.
 */

import { drawElectronics } from "./svg/drawElectronics.mjs";
import { drawLegend, drawRemapNotes } from "./svg/drawLegend.mjs";
import { drawMains } from "./svg/drawMains.mjs";
import { drawUpper } from "./svg/drawUpper.mjs";
import { drawWires } from "./svg/drawWires.mjs";
import { drawZoneLabels, drawZones } from "./svg/drawZones.mjs";
import { dimH, dimV, esc, roundSvgNumbers } from "./svg/util.mjs";

/**
 * @param {ReturnType<import('./hardwareLayout.mjs').buildHardwareLayout>} layout
 */
export function renderHardwareSvg(layout) {
  const p = layout.placement;
  const W = p.enclosure.widthMm;
  const H = p.enclosure.heightMm;
  const pad = 80;
  const legendW = 360;
  const remapH = 70 + layout.remapped.changes.length * 10;
  const svgW = W + pad * 2 + legendW;
  const svgH = H + pad * 2 + 140 + remapH;
  const panelNo = layout.panel;

  const ox = pad;
  const oy = pad + 46;

  /** @type {string[]} */
  const parts = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" data-panel="${panelNo}" data-hardware="1" data-provisional="true">`,
  );
  parts.push(
    `<title>Rozvadec ${panelNo} - real-hardware pin-level schematic</title>`,
  );
  parts.push(`<desc>${esc(layout.banner)}</desc>`);
  parts.push(`<defs>
    <pattern id="louver" width="4" height="6" patternUnits="userSpaceOnUse">
      <rect x="0" y="1" width="4" height="1.2" fill="#9e9e9e" opacity="0.55"/>
    </pattern>
    <pattern id="pe-stripe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="3" height="6" fill="#FDD835"/>
      <rect x="3" width="3" height="6" fill="#2E7D32"/>
    </pattern>
  </defs>`);
  parts.push(`<style>
    .title { font: 700 18px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #1c1c1e; }
    .sub { font: 10px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #5c5c60; }
    .banner { font: 700 9px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #922b21; }
    .zone { font: 700 9px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #1c1c1e; }
    .label { font: 700 6.5px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #1c1c1e; }
    .tiny { font: 5px "IBM Plex Mono", "DejaVu Sans Mono", monospace; fill: #37474f; }
    .micro { font: 4px "IBM Plex Mono", "DejaVu Sans Mono", monospace; fill: #455A64; }
    .callout { font: 2px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #1c1c1e; }
    .dim { font: 8px "IBM Plex Mono", "DejaVu Sans Mono", monospace; fill: #2c3e50; }
    .legend { font: 9px "IBM Plex Sans", "DejaVu Sans", sans-serif; fill: #1c1c1e; }
    .box { fill: #f7f6f2; stroke: #1c1c1e; stroke-width: 2; }
    .rail { fill: #cfd8dc; stroke: #78909c; stroke-width: 0.5; }
    .duct { fill: #eceff1; stroke: #90a4ae; stroke-width: 0.6; stroke-dasharray: 3 2; }
    .barrier { fill: #f5b7b1; stroke: #922b21; stroke-width: 1; stroke-dasharray: 4 2; }
    .mod { stroke: #1c1c1e; stroke-width: 0.55; }
    .wire { fill: none; stroke-width: 0.65; opacity: 0.9; cursor: pointer; }
    .wire.eth { stroke-width: 1.3; stroke-dasharray: 3 1.5; }
    .wire.utp { stroke-width: 0.5; stroke-dasharray: 2 1.2; }
    .hit { cursor: pointer; }
    .screw { fill: #b0bec5; stroke: #546e7a; stroke-width: 0.25; }
    /* Light-on-dark / accent fills: more specific than .label/.micro so they
       beat the default fill without a per-element style fill attribute. */
    .f-f1f5f9 { fill: #f1f5f9; }
    .f-cbd5e1 { fill: #cbd5e1; }
    .f-94a3b8 { fill: #94a3b8; }
    .f-bae6fd { fill: #bae6fd; }
    .f-fca5a5 { fill: #fca5a5; }
    .f-e2e8f0 { fill: #e2e8f0; }
    .f-fde68a { fill: #fde68a; }
    .f-a5d6a7 { fill: #a5d6a7; }
    .f-b45309 { fill: #b45309; }
    .f-fff { fill: #fff; }
    .f-7f0000 { fill: #7f0000; }
    .f-111 { fill: #111; }
    .f-dcedc8 { fill: #dcedc8; }
  </style>`);

  // Explicit light canvas background (opaque PNG / dark-theme viewers)
  parts.push(
    `<rect id="canvas-bg" x="0" y="0" width="${svgW}" height="${svgH}" fill="#fffdf8"/>`,
  );

  parts.push(
    `<text class="title" x="${ox}" y="${oy - 30}">${esc(layout.meta.name)} | Panel ${panelNo} | real hardware</text>`,
  );
  parts.push(
    `<text class="sub" x="${ox}" y="${oy - 16}">${esc(layout.meta.room)} | ${layout.sizingWatts24V} W @ 24 V | Flex Mini | ${layout.summary.pwmAmps}x D4184 | PTFIX | ESP32-P4-ETH</text>`,
  );
  parts.push(`<text class="banner" x="${ox}" y="${oy - 4}">${esc(layout.banner)}</text>`);

  parts.push(
    `<g id="enclosure" data-width-mm="${W}" data-height-mm="${H}" transform="translate(${ox},${oy})">`,
  );
  parts.push(`<rect class="box" x="0" y="0" width="${W}" height="${H}" rx="3"/>`);

  drawZones(parts, p); // zone geometry (ducts / barrier) under wires
  drawWires(parts, p, layout);
  drawUpper(parts, p, layout);
  drawElectronics(parts, p, layout);
  drawMains(parts, p);
  // Zone title pills last so left-channel wires cannot cover them
  drawZoneLabels(parts, p);

  parts.push(`</g>`);

  parts.push(dimH(ox, oy + H + 14, W, `${W} mm outer`));
  parts.push(dimV(ox - 14, oy, H, `${H} mm outer`));

  const sbX = ox + W - 100;
  const sbY = oy + H + 42;
  parts.push(`<g id="scale-bar"><line x1="${sbX}" y1="${sbY}" x2="${sbX + 100}" y2="${sbY}" stroke="#1c1c1e" stroke-width="2"/>
    <line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="#1c1c1e" stroke-width="2"/>
    <line x1="${sbX + 100}" y1="${sbY - 4}" x2="${sbX + 100}" y2="${sbY + 4}" stroke="#1c1c1e" stroke-width="2"/>
    <text class="dim" x="${sbX + 50}" y="${sbY + 12}" text-anchor="middle">100 mm</text></g>`);

  drawLegend(parts, layout, ox + W + 36, oy);
  drawRemapNotes(parts, layout, ox, oy + H + 60);

  parts.push(`<g id="search-index" display="none">`);
  for (const c of layout.circuits) {
    if (!c.deviceId) continue;
    const cable = c.cableNumber != null ? `C${c.cableNumber}` : "";
    parts.push(
      `<text data-id="${esc(c.deviceId)}" data-cable="${esc(cable)}" data-circuit="${esc(c.id)}">${esc(c.deviceId)} ${esc(cable)} ${esc(c.label || "")}</text>`,
    );
  }
  parts.push(`</g>`);
  parts.push(`</svg>`);
  return roundSvgNumbers(parts.join("\n"));
}

/** @deprecated Use renderHardwareSvg */
export function renderPanel3HardwareSvg(layout) {
  return renderHardwareSvg(layout);
}