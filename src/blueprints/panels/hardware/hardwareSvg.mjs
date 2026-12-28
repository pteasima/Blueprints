/**
 * Real-hardware Panel 3 SVG — 1 user unit = 1 mm.
 * ASCII-only labels (no Unicode arrows/dashes) so CairoSVG PNG never shows
 * missing-glyph boxes. Explicit light background for opaque exports.
 */

import { WIRE_COLORS } from "./catalogue.mjs";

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

function drawZones(parts, p) {
  for (const [id, z] of Object.entries(p.zones)) {
    parts.push(`<g id="zone-${id}" data-zone="${id}">`);
    if (id === "barrier") {
      parts.push(
        `<rect class="barrier" x="25" y="${z.y}" width="${p.railWidthMm}" height="${z.heightMm}"/>`,
      );
    }
    parts.push(`</g>`);
  }
  const ductYs = [
    p.zones.upper.y + p.zones.upper.heightMm,
    ...((p.elecRowMeta || []).slice(0, -1).map((r) => r.y + r.heightMm)),
    p.zones.electronics.y + p.zones.electronics.heightMm,
  ];
  ductYs.forEach((ductY, i) => {
    parts.push(
      `<rect class="duct" id="duct-${i}" x="20" y="${ductY}" width="${p.railWidthMm + 10}" height="${p.ductMm}" rx="2"/>`,
    );
    parts.push(
      `<text class="micro" x="24" y="${ductY + 11}">slotted cable duct</text>`,
    );
  });
}

/** Opaque zone titles drawn above wires so left bundles cannot cover them. */
function drawZoneLabels(parts, p) {
  // Past the densest left vertical wire channel (~x 20-90)
  const zoneLabelX = 110;
  const nEsp = (p.esps || []).length;
  const shortZone = {
    upper: "TOP | PTFIX + Flex Mini + PSUs",
    electronics: `Electronics | ${nEsp}x ESP + L/R D4184`,
    barrier: "SELV / mains barrier",
    mains: (p.relays || []).length
      ? `BOTTOM | 230 V + ${(p.relays || []).length}x M457V + socket`
      : "BOTTOM | 230 V + socket",
  };
  parts.push(`<g id="zone-labels">`);
  for (const [id, z] of Object.entries(p.zones)) {
    const label = `${shortZone[id] || z.label} | ${Math.round(z.heightMm)} mm`;
    const approxW = Math.min(260, 6.1 * label.length + 8);
    const ly = z.y - 3;
    parts.push(
      `<rect class="zone-pill" x="${zoneLabelX - 4}" y="${ly - 9}" width="${approxW}" height="12" rx="2" fill="#ffffff" stroke="#c5c0b5" stroke-width="0.5"/>`,
    );
    parts.push(
      `<text class="zone" x="${zoneLabelX}" y="${ly}">${esc(label)}</text>`,
    );
  }
  parts.push(`</g>`);
}

function drawUpper(parts, p, layout) {
  parts.push(`<g id="zone-upper-content">`);

  for (const b of p.ptfixReds || [p.ptfixRed]) {
    drawPtfix(parts, b, "#C62828", "#fff", "ckt-24v-dist");
  }
  for (const b of p.ptfixBlks || [p.ptfixBlk]) {
    drawPtfix(parts, b, "#212121", "#fff", "ckt-24v-dist");
  }

  for (const u of p.unifis || [p.unifi]) {
    drawFlexMini(parts, u, layout);
  }

  for (const n of p.ndrs || [p.ndr]) {
    drawNdr(parts, n);
  }

  drawHdr(parts, p.hdr);

  parts.push(
    `<text class="micro" x="30" y="${p.zones.upper.y + 12}">CYKY +24V -> red PTFIX (per PSU group) | Warm-/Cool- or L- White -> D4184 OUT- | UTP -> ESP | ETH -> Flex Mini P1 | independent PSUs</text>`,
  );
  parts.push(`</g>`);
}

function drawFlexMini(parts, u, layout) {
  // Flex Mini — all text inside 107.2 mm box, light-on-dark

  parts.push(
    `<g class="searchable hit" id="${u.id}" data-kind="poe_switch" data-search="unifi flex mini usw-flex-mini">`,
  );
  parts.push(
    `<rect class="mod" x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" fill="#263238" rx="2"/>`,
  );
  parts.push(
    `<text class="label" x="${u.x + u.w / 2}" y="${u.y + 11}" text-anchor="middle" style="fill:#f1f5f9">UniFi Flex Mini</text>`,
  );
  parts.push(
    `<text class="micro" x="${u.x + u.w / 2}" y="${u.y + 20}" text-anchor="middle" style="fill:#cbd5e1">USW-Flex-Mini</text>`,
  );
  parts.push(
    `<text class="micro" x="${u.x + u.w / 2}" y="${u.y + 28}" text-anchor="middle" style="fill:#94a3b8">${u.w} x ${u.h} x ${u.d} mm</text>`,
  );
  const portPitch = (u.w - 20) / 4;
  const flexIndex = u.index || 1;
  const roles = Array.from({ length: 5 }, (_, i) => {
    if (flexIndex === 1 && i === 0) return "P1 PoE IN";
    if (flexIndex > 1 && i === 0) return "P1 daisy";
    const esp = (layout.placement.esps || []).find(
      (e) => (e.flexIndex || 1) === flexIndex && (e.ethFlexPort || e.ethPort) === i + 1,
    );
    return esp ? `P${i + 1} ESP${esp.index}` : `P${i + 1} spare`;
  });
  const powerNote =
    u.power === "usb-c"
      ? "5x GbE | USB-C 5V from HDR | no PoE out"
      : "5x GbE | PoE IN P1 | no PoE out";
  parts.push(
    `<text class="micro" x="${u.x + u.w / 2}" y="${u.y + 36}" text-anchor="middle" style="fill:#94a3b8">${powerNote}</text>`,
  );
  for (let i = 0; i < 5; i++) {
    const px = u.x + 10 + i * portPitch;
    const py = u.y + u.h - 14;
    const esp = (layout.placement.esps || []).find(
      (e) => (e.flexIndex || 1) === flexIndex && (e.ethFlexPort || e.ethPort) === i + 1,
    );
    const fill =
      flexIndex === 1 && i === 0 ? "#ea580c" : esp || (flexIndex > 1 && i === 0) ? "#15803d" : "#475569";
    const portKey =
      flexIndex === 1 && !(layout.placement.unifis || []).length > 1
        ? `unifi-P${i + 1}`
        : `unifi${flexIndex}-P${i + 1}`;
    parts.push(
      `<g class="hit" data-port="${flexIndex === 1 ? `unifi-P${i + 1}` : portKey}" data-search="${esc(roles[i])}" data-circuit="${flexIndex === 1 && i === 0 ? "ckt-eth-uplink" : esp ? `ckt-eth-${esp.id}` : ""}">`,
    );
    parts.push(
      `<rect x="${px - 5.5}" y="${py}" width="11" height="8" fill="${fill}" stroke="#a5d6a7" stroke-width="0.3" rx="0.5"/>`,
    );
    parts.push(
      `<text class="micro" x="${px}" y="${py - 2}" text-anchor="middle" style="fill:#f1f5f9">${esc(roles[i])}</text>`,
    );
    parts.push(`</g>`);
  }
  parts.push(`</g>`);
}

function drawNdr(parts, n) {
  const modelShort = (n.model || "Mean Well NDR-240-24").replace("Mean Well ", "");
  const tiny = modelShort.includes("XDR-960")
    ? "24V 40A 960W"
    : modelShort.includes("480")
      ? "24V 20A 480W"
      : "24V 10A 240W";
  const group = n.loadGroup || n.index || 1;
  const loadNote =
    n.sizingWatts != null
      ? `G${group} ${Math.round(n.sizingWatts)}W / ${n.ratedWatts || "?"}W`
      : `G${group} independent`;
  parts.push(
    `<g class="searchable hit" id="${esc(n.id)}" data-kind="psu_24v" data-search="mean well ${esc(modelShort.toLowerCase())} load group ${group}" data-circuit="ckt-24v-dist" data-load-group="${group}">`,
  );
  parts.push(
    `<rect class="mod" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="#eceff1" rx="1.5"/>`,
  );
  parts.push(
    `<rect x="${n.x + 3}" y="${n.y + 22}" width="7" height="${n.h - 44}" fill="url(#louver)"/>`,
  );
  parts.push(
    `<rect x="${n.x + n.w - 10}" y="${n.y + 22}" width="7" height="${n.h - 44}" fill="url(#louver)"/>`,
  );
  parts.push(
    `<text class="label" x="${n.x + n.w / 2}" y="${n.y + 12}" text-anchor="middle">${esc(modelShort)}</text>`,
  );
  parts.push(
    `<text class="tiny" x="${n.x + n.w / 2}" y="${n.y + 21}" text-anchor="middle">${tiny}</text>`,
  );
  parts.push(
    `<text class="micro" x="${n.x + n.w / 2}" y="${n.y + 29}" text-anchor="middle">${esc(loadNote)}</text>`,
  );
  parts.push(
    `<text class="micro" x="${n.x + n.w / 2}" y="${n.y + 36}" text-anchor="middle">${n.w}x${n.h}x${n.d} | RCBO ${n.rcboIndex || 1}</text>`,
  );
  for (const [i, name] of ["-V", "-V", "+V", "+V"].entries()) {
    parts.push(
      screwTerminal(
        n.x + 10 + i * Math.min(12, (n.w - 20) / 3),
        n.y + 42,
        name,
        name.startsWith("+") ? "#C62828" : "#212121",
      ),
    );
  }
  parts.push(
    `<circle cx="${n.x + n.w / 2}" cy="${n.y + 62}" r="2.5" fill="#2E7D32"/><text class="micro" x="${n.x + n.w / 2 + 8}" y="${n.y + 64}">DC OK</text>`,
  );
  parts.push(
    `<text class="micro" x="${n.x + n.w / 2}" y="${n.y + 74}" text-anchor="middle">V ADJ</text>`,
  );
  for (const [i, pair] of [
    ["FG", "url(#pe-stripe)"],
    ["AC/N", "#1E5AA8"],
    ["AC/L", "#8B4513"],
  ].entries()) {
    parts.push(
      screwTerminal(n.x + 14 + i * 16, n.y + n.h - 14, pair[0], pair[1]),
    );
  }
  parts.push(`</g>`);
}

function drawHdr(parts, h) {
  parts.push(
    `<g class="searchable hit" id="${h.id}" data-kind="psu_5v" data-search="mean well hdr-30-5" data-circuit="ckt-5v-dist">`,
  );
  parts.push(
    `<rect class="mod" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" fill="#fff8e1" rx="1.5"/>`,
  );
  parts.push(
    `<text class="label" x="${h.x + h.w / 2}" y="${h.y + 11}" text-anchor="middle">HDR-30-5</text>`,
  );
  parts.push(
    `<text class="tiny" x="${h.x + h.w / 2}" y="${h.y + 20}" text-anchor="middle">5V 3A</text>`,
  );
  parts.push(
    `<text class="micro" x="${h.x + h.w / 2}" y="${h.y + 28}" text-anchor="middle">${h.w}x${h.h}x${h.d}</text>`,
  );
  parts.push(screwTerminal(h.x + 10, h.y + 42, "+V", "#EF6C00"));
  parts.push(screwTerminal(h.x + 24, h.y + 42, "-V", "#424242"));
  parts.push(screwTerminal(h.x + 10, h.y + h.h - 14, "L", "#8B4513"));
  parts.push(screwTerminal(h.x + 24, h.y + h.h - 14, "N", "#1E5AA8"));
  parts.push(`</g>`);
}

function drawPtfix(parts, b, fill, textFill, circuitId) {
  const group = b.pairIndex || 1;
  parts.push(
    `<g class="searchable hit" id="${esc(b.id)}" data-kind="ptfix" data-search="${esc(b.model)} ${esc(b.label)} load group ${group}" data-circuit="${esc(circuitId)}" data-load-group="${group}">`,
  );
  parts.push(
    `<rect class="mod" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${fill}" rx="1.5"/>`,
  );
  // Visual snap seam between 6/18 and 6x2.5
  parts.push(
    `<line x1="${b.x + 56.5}" y1="${b.y + 2}" x2="${b.x + 56.5}" y2="${b.y + b.h - 2}" stroke="${textFill}" stroke-width="0.4" opacity="0.45"/>`,
  );
  // Inline style fill beats CSS .label/.micro (dark default) for light-on-dark.
  parts.push(
    `<text class="label" x="${b.x + b.w / 2}" y="${b.y + 10}" text-anchor="middle" style="fill:${textFill}">${esc(b.label)}</text>`,
  );
  parts.push(
    `<text class="micro" x="${b.x + b.w / 2}" y="${b.y + 18}" text-anchor="middle" style="fill:${textFill}">PTFIX | ${esc(b.psuId || `PSU${group}`)}</text>`,
  );
  parts.push(
    `<text class="micro" x="${b.x + b.w / 2}" y="${b.y + 25}" text-anchor="middle" style="fill:${textFill}">${b.w} x ${b.h} mm | 24 ports</text>`,
  );
  // Push-in outlet dots
  for (let i = 0; i < 24; i++) {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const cx = b.x + 14 + col * 4.6;
    const cy = b.y + 32 + row * 8;
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="1.1" fill="${textFill}" opacity="0.85"/>`,
    );
  }
  // Feed-in marker
  parts.push(
    `<rect x="${b.x + 2}" y="${b.y + b.h / 2 - 5}" width="8" height="10" fill="${textFill}" opacity="0.35" rx="1"/>`,
  );
  parts.push(
    `<text class="micro" x="${b.x + 6}" y="${b.y + b.h / 2 + 1.2}" text-anchor="middle" style="fill:${fill === "#C62828" ? "#7f0000" : "#111"}">6</text>`,
  );
  parts.push(`</g>`);
}

function drawElectronics(parts, p, layout) {
  parts.push(`<g id="zone-electronics-content">`);
  for (const esp of p.esps) {
    parts.push(
      `<rect class="rail" x="25" y="${esp.y + esp.h / 2 - 9}" width="${p.railWidthMm}" height="18" rx="1"/>`,
    );
  }
  for (const esp of p.esps) drawEspCarrier(parts, esp, layout);
  for (const pwm of p.pwms) drawD4184(parts, pwm, layout);
  parts.push(`</g>`);
}

function drawEspCarrier(parts, esp, layout) {
  const board = esp.board;
  const search = [
    esp.id,
    "esp32",
    "p4",
    ...layout.circuits.filter((c) => c.esp32 === esp.id).map((c) => c.deviceId),
  ].join(" ");
  parts.push(
    `<g class="searchable hit" id="${esc(esp.id)}" data-kind="esp32_p4" data-search="${esc(search)}" data-esp="${esc(esp.id)}">`,
  );
  parts.push(
    `<rect class="mod" x="${esp.x}" y="${esp.y}" width="${esp.w}" height="${esp.h}" fill="#e8f5e9" rx="1.5"/>`,
  );
  parts.push(
    `<text class="micro" x="${esp.x + esp.w / 2}" y="${esp.y + esp.h + 5}" text-anchor="middle">${esp.w} x ${esp.h} mm carrier</text>`,
  );

  const bw = board.boardMm.w;
  const bh = board.boardMm.h;
  const bx = esp.x + (esp.w - bw) / 2;
  const by = esp.y + (esp.h - bh) / 2;
  parts.push(
    `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#1b5e20" stroke="#000" stroke-width="0.4" rx="1"/>`,
  );
  parts.push(
    `<rect x="${bx + 3}" y="${by + 4}" width="${bw - 6}" height="10" fill="#37474f" stroke="#90a4ae" stroke-width="0.3" rx="1"/>`,
  );
  parts.push(
    `<text class="micro" x="${bx + bw / 2}" y="${by + 11}" text-anchor="middle" style="fill:#f1f5f9">P4</text>`,
  );
  parts.push(
    `<rect x="${bx + 3}" y="${by + 16}" width="${bw - 6}" height="10" fill="#212121" stroke="#9e9e9e" stroke-width="0.3" rx="0.5"/>`,
  );
  parts.push(
    `<text class="micro" x="${bx + bw / 2}" y="${by + 23}" text-anchor="middle" style="fill:#a5d6a7">RJ45</text>`,
  );
  parts.push(
    `<rect x="${bx + bw / 2 - 4}" y="${by + bh - 5}" width="8" height="3" fill="#b0bec5" rx="0.5"/>`,
  );
  parts.push(
    `<text class="tiny" x="${esp.x + esp.w / 2}" y="${esp.y - 2}" text-anchor="middle" fill="#1b5e20">${esc(esp.id)} | 21x78 | ETH P${esp.ethPort}</text>`,
  );

  const pitch = esp.carrier.terminalPitchMm;
  const pinStartY = esp.y + 6;
  for (const [side, pins, x] of [
    ["left", board.headerPins.left, esp.x + 3],
    ["right", board.headerPins.right, esp.x + esp.w - 3],
  ]) {
    pins.forEach((pin, i) => {
      const py = pinStartY + i * pitch;
      const used = [...(layout.remapped.usedByEsp.get(esp.id) || [])].includes(
        pin.gpio,
      );
      const circ = layout.circuits.find(
        (c) => c.esp32 === esp.id && c.gpio === pin.gpio,
      );
      const fill = pin.gpio == null ? "#90a4ae" : used ? "#ffecb3" : "#fafafa";
      const full = circ
        ? pinCalloutFull(circ)
        : pin.gpio == null
          ? `p${pin.pin} ${pin.name}`
          : `p${pin.pin} ${pin.name}${used ? "" : " free"}`;
      parts.push(
        `<g class="hit" data-port="${esc(esp.id)}-pin${pin.pin}" data-gpio="${pin.gpio ?? ""}" data-circuit="${esc(circ?.id || "")}" data-search="${esc([esp.id, pin.name, circ?.deviceId, full].filter(Boolean).join(" "))}">`,
      );
      parts.push(`<circle class="screw" cx="${x}" cy="${py}" r="1.3" fill="${fill}"/>`);
      const calloutX =
        side === "left" ? esp.x - 3 : esp.x + esp.w + 3;
      const anchor = side === "left" ? "end" : "start";
      const stagger = (i % 2) * 1.0;
      // Used pins: full human label; unused: short — stays in callout band
      const text = used || circ
        ? layout.panel === 3
          ? full
          : circ
            ? `G${circ.gpio} ${circ.kind === "pwm_drive" ? (circ.color === "cool" ? "C" : circ.color === "white" ? "Wh" : "W") : circ.kind === "blind_coil" ? circ.coil : shortRoom(circ.roomName)}`
            : full
        : `p${pin.pin} ${asciiName(pin.name)}`;
      parts.push(
        `<text class="callout" x="${calloutX}" y="${py + 0.7 + stagger}" text-anchor="${anchor}">${esc(text)}</text>`,
      );
      parts.push(`</g>`);
    });
  }
  parts.push(`</g>`);
}

function asciiName(name) {
  return String(name).replace(/×/g, "x").replace(/−/g, "-").replace(/–/g, "-");
}

function pinCalloutFull(circ) {
  if (circ.kind === "pwm_drive") {
    const color =
      circ.color === "cool" ? "Cool" : circ.color === "white" ? "White" : "Warm";
    const cores = circ.coresLabel || (circ.color === "white" ? "2c" : "4c");
    return `GPIO${circ.gpio} -> ${circ.pwmModule} TRIG ${shortRoom(circ.roomName)} ${color} ${cores}`;
  }
  if (circ.kind === "blind_coil") {
    const mod = circ.relayModule
      ? circ.relayModule.replace(/^P\d+-/, "")
      : "M457V";
    const ch = circ.relayChannel != null ? ` IN${circ.relayChannel}` : "";
    return `GPIO${circ.gpio} ${circ.coil} ${mod}${ch} ${shortRoom(circ.roomName)}`;
  }
  if (circ.kind === "switch") {
    return `GPIO${circ.gpio} <- UTP ${shortRoom(circ.roomName)} ${circ.signal || circ.role}`;
  }
  if (circ.kind === "contact") {
    return `GPIO${circ.gpio} <- UTP ${shortRoom(circ.roomName)} contact`;
  }
  if (circ.kind === "mmwave") {
    return `GPIO${circ.gpio} <-> UTP ${shortRoom(circ.roomName)} mmWave`;
  }
  return `GPIO${circ.gpio}`;
}

function shortRoom(room) {
  return String(room || "")
    .replace(/^\d+\.\d+\s*/, "")
    .slice(0, 12);
}

function drawD4184(parts, pwm, layout) {
  const circ = pwm.channels[0] || pwm.circuit;
  const colorLabel =
    pwm.color === "cool"
      ? "Cool"
      : pwm.color === "white"
        ? "White"
        : "Warm";
  const coresShort =
    pwm.channelMode === "single" || pwm.color === "white" ? "2c" : "4c";
  const loadGroup = pwm.loadGroup || pwm.psuGroup?.pairIndex || null;
  const search = [
    pwm.id,
    "d4184",
    pwm.deviceId,
    pwm.roomName,
    colorLabel,
    coresShort,
    loadGroup ? `G${loadGroup}` : "",
    pwm.outdoor ? "outdoor" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const warm = pwm.color === "warm";
  const white = pwm.color === "white";
  const fill = white ? "#f1f8e9" : warm ? "#fff8e1" : "#e3f2fd";
  const mirrored = Boolean(pwm.mirrored);
  parts.push(
    `<g class="searchable hit" id="${esc(pwm.id)}" data-kind="d4184" data-search="${esc(search)}" data-amp="${esc(pwm.id)}" data-circuit="${esc(circ?.id || "")}" data-side="${esc(pwm.headerSide || "")}" data-load-group="${loadGroup || ""}" data-cores="${coresShort}">`,
  );
  parts.push(
    `<rect class="mod" x="${pwm.x}" y="${pwm.y}" width="${pwm.w}" height="${pwm.h}" fill="${fill}" rx="1"/>`,
  );
  // Dark PCB inset — internal labels are light-on-dark for contrast
  const pcbW = pwm.w - 4;
  const pcbH = pwm.h - 10;
  const pcbX = pwm.x + 2;
  const pcbY = pwm.y + 6;
  parts.push(
    `<rect x="${pcbX}" y="${pcbY}" width="${pcbW}" height="${pcbH}" fill="#1e293b" stroke="#64748b" stroke-width="0.3" rx="0.5"/>`,
  );
  // Title above holder — layout leaves >=3 mm to duct; keep ~2.5 mm above card
  parts.push(
    `<text class="micro" x="${pwm.x + pwm.w / 2}" y="${pwm.y - 2.5}" text-anchor="middle" fill="#334155">D4184</text>`,
  );

  // Five pads: 24V+/- top; PWM/GND on ESP-facing side; OUT- on the field side.
  const term = (key, x, y, fill, circuitId) => {
    parts.push(
      `<g class="hit" data-port="${esc(pwm.id)}-${esc(key)}" data-circuit="${esc(circuitId || circ?.id || "")}" data-search="${esc(`${pwm.id} ${key} ${search}`)}">`,
    );
    parts.push(`<circle class="screw" cx="${x}" cy="${y}" r="1.35" fill="${fill}"/>`);
    parts.push(`</g>`);
  };
  const sxPwm = mirrored ? pwm.x + pwm.w - 4 : pwm.x + 4;
  const sxOut = mirrored ? pwm.x + 4 : pwm.x + pwm.w - 4;
  const sy24 = pcbY + 5;
  const syP = pcbY + 13;
  const syOut = pcbY + 22;
  const syG = pcbY + 31;
  term("24V+", pwm.x + pwm.w / 2 - 5, sy24, "#ef4444", "ckt-24v-dist");
  term("24V-", pwm.x + pwm.w / 2 + 5, sy24, "#94a3b8", "ckt-24v-dist");
  term("PWM", sxPwm, syP, white ? "#9CCC65" : warm ? "#F9A825" : "#00ACC1");
  term("GND", sxPwm, syG, "#cbd5e1");
  term("OUT-", sxOut, syOut, white ? "#558B2F" : warm ? "#FF8F00" : "#38bdf8");

  parts.push(
    `<text class="micro" x="${pwm.x + pwm.w / 2 - 5}" y="${sy24 - 2.8}" text-anchor="middle" style="fill:#fca5a5">+</text>`,
  );
  parts.push(
    `<text class="micro" x="${pwm.x + pwm.w / 2 + 5}" y="${sy24 - 2.8}" text-anchor="middle" style="fill:#e2e8f0">-</text>`,
  );
  parts.push(
    `<text class="micro" x="${sxPwm}" y="${syP - 2.6}" text-anchor="middle" style="fill:#f1f5f9">PWM</text>`,
  );
  // Mirrored cards: keep GND tucked above its pad (PWM-style) so the wide
  // "Warm" glyph can own the bottom-left of the PCB without "WarGND".
  const gndLabelY = mirrored ? syG - 2.6 : syG + 4.2;
  parts.push(
    `<text class="micro" x="${sxPwm}" y="${gndLabelY}" text-anchor="middle" style="fill:#f1f5f9">GND</text>`,
  );
  const outChars = ["O", "U", "T", "-"];
  outChars.forEach((ch, i) => {
    parts.push(
      `<text class="micro" x="${sxOut}" y="${syOut - 4.8 + i * 3.5}" text-anchor="middle" style="fill:#bae6fd">${ch}</text>`,
    );
  });
  // Color label opposite the PWM/GND column. Mirrored Warm sits bottom-left.
  const colorX = mirrored ? pcbX + 5 : pwm.x + pwm.w / 2 + 3;
  const colorFill = white ? "#dcedc8" : "#fde68a";
  parts.push(
    `<text class="micro" x="${colorX}" y="${pcbY + pcbH - 2.2}" text-anchor="middle" style="fill:${colorFill}">${esc(colorLabel)}</text>`,
  );
  if (loadGroup) {
    parts.push(
      `<text class="micro" x="${pwm.x + pwm.w / 2}" y="${pwm.y + 4.2}" text-anchor="middle" fill="#6d4c41">G${loadGroup} ${coresShort}</text>`,
    );
  }

  // Room/GPIO below holder — lands in the inter-row gap
  parts.push(
    `<text class="callout" x="${pwm.x + pwm.w / 2}" y="${pwm.y + pwm.h + 4.5}" text-anchor="middle">${esc(shortRoom(pwm.roomName))} GPIO${pwm.gpio}</text>`,
  );
  parts.push(`</g>`);
}

function drawMains(parts, p) {
  parts.push(`<g id="zone-mains-content">`);
  parts.push(
    `<rect class="rail" x="25" y="${p.rcbo.y + p.rcbo.h / 2 - 9}" width="${p.railWidthMm}" height="18" rx="1"/>`,
  );
  for (const r of p.rcbos || [p.rcbo]) {
    parts.push(
      `<g class="searchable hit" id="${esc(r.id)}" data-kind="rcd_2p" data-search="abb ds201 rcbo c16" data-circuit="ckt-mains-24">`,
    );
    parts.push(
      `<rect class="mod" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fce4ec" rx="1"/>`,
    );
    parts.push(
      `<rect x="${r.x + 6}" y="${r.y + 20}" width="10" height="28" fill="#c62828" rx="1"/>`,
    );
    parts.push(
      `<rect x="${r.x + 20}" y="${r.y + 20}" width="10" height="28" fill="#1565c0" rx="1"/>`,
    );
    parts.push(
      `<text class="label" x="${r.x + r.w / 2}" y="${r.y + 12}" text-anchor="middle">ABB DS201</text>`,
    );
    parts.push(
      `<text class="tiny" x="${r.x + r.w / 2}" y="${r.y + 58}" text-anchor="middle">C16 A30${r.index ? ` #${r.index}` : ""}</text>`,
    );
    parts.push(
      `<text class="micro" x="${r.x + r.w / 2}" y="${r.y + r.h - 4}" text-anchor="middle">${r.w} x ${r.h} mm</text>`,
    );
    parts.push(`</g>`);
  }

  const inn = p.inlet;
  parts.push(
    `<g class="searchable hit" id="${inn.id}" data-kind="mains_inlet" data-search="mains L N PE">`,
  );
  parts.push(
    `<rect class="mod" x="${inn.x}" y="${inn.y}" width="${inn.w}" height="${inn.h}" fill="#ffebee" rx="1"/>`,
  );
  parts.push(
    `<text class="label" x="${inn.x + inn.w / 2}" y="${inn.y + 12}" text-anchor="middle">230 V in</text>`,
  );
  parts.push(screwTerminal(inn.x + 10, inn.y + 28, "L", "#8B4513"));
  parts.push(screwTerminal(inn.x + 27, inn.y + 28, "N", "#1E5AA8"));
  parts.push(screwTerminal(inn.x + 44, inn.y + 28, "PE", "url(#pe-stripe)"));
  parts.push(`</g>`);

  const sock = p.socket;
  if (sock) {
    parts.push(
      `<g class="searchable hit" id="${sock.id}" data-kind="service_socket" data-search="eaton z-sd230-bs 266876 socket" data-circuit="ckt-mains-socket">`,
    );
    parts.push(
      `<rect class="mod" x="${sock.x}" y="${sock.y}" width="${sock.w}" height="${sock.h}" fill="#fff3e0" rx="1"/>`,
    );
    parts.push(
      `<circle cx="${sock.x + sock.w / 2}" cy="${sock.y + sock.h / 2 + 4}" r="12" fill="#ffe0b2" stroke="#e65100" stroke-width="0.6"/>`,
    );
    parts.push(
      `<circle cx="${sock.x + sock.w / 2}" cy="${sock.y + sock.h / 2 + 1}" r="1.4" fill="#5d4037"/>`,
    );
    parts.push(
      `<text class="label" x="${sock.x + sock.w / 2}" y="${sock.y + 10}" text-anchor="middle">Z-SD230-BS</text>`,
    );
    parts.push(
      `<text class="micro" x="${sock.x + sock.w / 2}" y="${sock.y + sock.h - 4}" text-anchor="middle">230V 16A Type E</text>`,
    );
    parts.push(`</g>`);
  }

  if (p.wago221) {
    const w = p.wago221;
    parts.push(
      `<g class="searchable hit" id="${w.id}" data-kind="wago_221" data-search="wago 221-415 lever" data-circuit="ckt-mains-24">`,
    );
    parts.push(
      `<rect class="mod" x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" fill="#e8f5e9" rx="1"/>`,
    );
    parts.push(
      `<text class="label" x="${w.x + w.w / 2}" y="${w.y + 12}" text-anchor="middle">WAGO 221</text>`,
    );
    parts.push(
      `<text class="micro" x="${w.x + w.w / 2}" y="${w.y + 22}" text-anchor="middle">221-415 L/N/PE</text>`,
    );
    parts.push(
      `<text class="micro" x="${w.x + w.w / 2}" y="${w.y + 32}" text-anchor="middle">PSU isolate</text>`,
    );
    parts.push(`</g>`);
  }

  const relays = p.relays || [];
  // Draw a DIN rail under any secondary-rail M457V modules.
  const secondary = relays.filter((r) => r.rail === "secondary");
  if (secondary.length) {
    const y = secondary[0].y + secondary[0].h / 2 - 9;
    parts.push(
      `<rect class="rail" x="25" y="${y}" width="${p.railWidthMm}" height="18" rx="1"/>`,
    );
  }
  for (const mod of relays) {
    const blindList = (mod.blinds || []).join(" ");
    const search = [
      mod.id,
      "m457v",
      "hadex",
      "blind",
      "relay",
      blindList,
      "pending bench test",
      "3.3V",
    ]
      .filter(Boolean)
      .join(" ");
    parts.push(
      `<g class="searchable hit" id="${esc(mod.id)}" data-kind="blind_relay" data-search="${esc(search)}" data-circuit="">`,
    );
    parts.push(
      `<rect class="mod" x="${mod.x}" y="${mod.y}" width="${mod.w}" height="${mod.h}" fill="#ede7f6" rx="1.2"/>`,
    );
    parts.push(
      `<text class="label" x="${mod.x + mod.w / 2}" y="${mod.y + 12}" text-anchor="middle">Hadex M457V</text>`,
    );
    parts.push(
      `<text class="micro" x="${mod.x + mod.w / 2}" y="${mod.y + 22}" text-anchor="middle">8-ch SPDT | 24 V | 10 A</text>`,
    );
    parts.push(
      `<text class="micro" x="${mod.x + mod.w / 2}" y="${mod.y + 32}" text-anchor="middle">${esc((mod.blinds || []).join(" "))}</text>`,
    );
    parts.push(
      `<text class="micro" x="${mod.x + mod.w / 2}" y="${mod.y + 42}" text-anchor="middle">MOVE+DIR | NC=DN / NO=UP</text>`,
    );
    parts.push(
      `<text class="micro" x="${mod.x + mod.w / 2}" y="${mod.y + 54}" text-anchor="middle" style="fill:#b45309">pending bench test @ 3.3 V</text>`,
    );
    parts.push(
      `<text class="micro" x="${mod.x + mod.w / 2}" y="${mod.y + mod.h - 6}" text-anchor="middle">${mod.w} x ${mod.h} x ${mod.d} mm${mod.rail === "secondary" ? " | 2nd rail" : ""}</text>`,
    );
    // Channel ticks for assigned MOVE/DIR pairs
    for (const [blindId, pair] of Object.entries(mod.channels || {})) {
      for (const [coil, channel] of Object.entries(pair)) {
        const col = (channel - 1) % 4;
        const row = Math.floor((channel - 1) / 4);
        const cx = mod.x + 40 + col * 24;
        const cy = mod.y + 28 + row * 28;
        parts.push(
          `<circle class="screw" cx="${cx}" cy="${cy}" r="1.6" fill="${coil === "MOVE" ? "#7e57c2" : "#26a69a"}"/>`,
        );
        parts.push(
          `<text class="tiny" x="${cx}" y="${cy + 8}" text-anchor="middle">${channel}:${coil === "MOVE" ? "M" : "D"}</text>`,
        );
      }
    }
    parts.push(`</g>`);
  }
  if (relays.length) {
    const ys = relays.map((r) => r.y + r.h);
    const yMax = Math.max(...ys);
    parts.push(
      `<text class="micro" x="${p.railWidthMm / 2 + 25}" y="${yMax + 10}" text-anchor="middle">ESP 3.3 V GPIO -> M457V IN (S/S to GND) | interlock on contacts</text>`,
    );
  }

  parts.push(`</g>`);
}

function drawWires(parts, p, layout) {
  parts.push(`<g id="wires">`);
  const ports = p.ports;
  const ductMidUpperElec =
    p.zones.upper.y + p.zones.upper.heightMm + p.ductMm / 2;
  const ductMidElecBarrier =
    p.zones.electronics.y + p.zones.electronics.heightMm + p.ductMm / 2;

  let lane = 0;
  const lanePitch = 1.05;
  const traceById = new Map(
    layout.circuits.map((c) => [c.id, c.trace || c.label || c.id]),
  );

  function sideX(pt, towardX) {
    const gutter = 3.5 + (lane % 5) * 0.9;
    return towardX >= pt.x ? pt.x + gutter : pt.x - gutter;
  }

  function route(fromKey, toKey, wireClass, circuitId, extraClass = "") {
    const a = ports[fromKey];
    const b = ports[toKey];
    if (!a || !b) return;
    const col = WIRE_COLORS[wireClass]?.color || "#78909c";
    const lo = Math.min(a.y, b.y);
    const hi = Math.max(a.y, b.y);
    let hy;
    if (lo < p.zones.electronics.y && hi >= p.zones.electronics.y) {
      hy = ductMidUpperElec + (lane % 14) * lanePitch - 6;
    } else if (hi >= p.zones.barrier.y) {
      hy = ductMidElecBarrier + (lane % 10) * lanePitch - 4;
    } else if (lo >= p.zones.electronics.y && hi < p.zones.barrier.y) {
      hy = (a.y + b.y) / 2 + (lane % 5) * lanePitch;
    } else {
      hy = ductMidUpperElec + (lane % 10) * lanePitch - 4;
    }
    const ax = sideX(a, b.x);
    const bx = sideX(b, a.x);
    const path = `M ${a.x} ${a.y} L ${ax} ${a.y} L ${ax} ${hy} L ${bx} ${hy} L ${bx} ${b.y} L ${b.x} ${b.y}`;
    lane += 1;
    const trace = traceById.get(circuitId) || circuitId;
    parts.push(
      `<path class="wire hit ${extraClass}" data-circuit="${esc(circuitId)}" data-trace="${esc(trace)}" data-wire-class="${esc(wireClass)}" data-search="${esc(trace)}" stroke="${col}" d="${path}"/>`,
    );
  }

  route("eth-uplink-entry", "unifi-P1", "ETH", "ckt-eth-uplink", "eth");
  if ((p.unifis || []).length > 1) {
    route("unifi-P5", "unifi2-P1", "ETH", "ckt-eth-uplink", "eth");
  }
  for (const esp of p.esps) {
    const ethId = `ckt-eth-${esp.id}`;
    const flex = esp.flexIndex || 1;
    const port = esp.ethFlexPort || esp.ethPort;
    const ethTrace = `UniFi Flex Mini (Port ${esp.ethPort}) -> Cat6 patch -> ESP32-P4 #${esp.index} (${esp.id}) RJ45`;
    traceById.set(ethId, ethTrace);
    const fromKey =
      flex === 1 ? `unifi-P${port}` : `unifi${flex}-P${port}`;
    route(fromKey, `${esp.id}-rj45`, "ETH", ethId, "eth");
  }

  route("mains-L", "rcbo-in-L", "L", "ckt-mains-24");
  route("mains-N", "rcbo-in-N", "N", "ckt-mains-24");
  if (p.wago221) {
    route("rcbo-out-L", "wago221-L", "L", "ckt-mains-24");
    route("rcbo-out-N", "wago221-N", "N", "ckt-mains-24");
    route("mains-PE", "wago221-PE", "PE", "ckt-mains-24");
    (p.ndrs || [p.ndr]).forEach((n, idx) => {
      const tag = idx === 0 ? "ndr" : `ndr${idx + 1}`;
      route("wago221-L", `${tag}-L`, "L", "ckt-mains-24");
      route("wago221-N", `${tag}-N`, "N", "ckt-mains-24");
      route("wago221-PE", `${tag}-PE`, "PE", "ckt-mains-24");
    });
  } else {
    route("rcbo-out-L", "ndr-L", "L", "ckt-mains-24");
    route("rcbo-out-N", "ndr-N", "N", "ckt-mains-24");
    route("mains-PE", "ndr-PE", "PE", "ckt-mains-24");
  }
  route("rcbo-out-L", "hdr-L", "L", "ckt-mains-5");
  route("rcbo-out-N", "hdr-N", "N", "ckt-mains-5");
  route("rcbo-out-L", "socket-L", "L", "ckt-mains-socket");
  route("rcbo-out-N", "socket-N", "N", "ckt-mains-socket");
  route("mains-PE", "socket-PE", "PE", "ckt-mains-socket");

  // NDR -> PTFIX feeds
  route("ndr-+V", "ptfix-p-feed", "V24", "ckt-24v-dist");
  route("ndr--V", "ptfix-n-feed", "G24", "ckt-24v-dist");

  // PTFIX -> each D4184 supply
  let outIdx = 0;
  for (const pwm of p.pwms) {
    const pi = (outIdx % 24) + 1;
    route(`ptfix-p-${pi}`, `${pwm.id}-24V+`, "V24", "ckt-24v-dist");
    route(`ptfix-n-${pi}`, `${pwm.id}-24V-`, "G24", "ckt-24v-dist");
    outIdx += 1;
  }

  // Light +24V cores -> red PTFIX (never through D4184)
  for (const light of p.lights || []) {
    const p1 = light.ptfixPlus1;
    const p2 = light.ptfixPlus2;
    if (p1) {
      route(
        `light-${light.blueprintsId}-24v1`,
        `ptfix-p-${p1}`,
        "V24",
        "ckt-24v-dist",
      );
    }
    if (p2) {
      route(
        `light-${light.blueprintsId}-24v2`,
        `ptfix-p-${p2}`,
        "V24",
        "ckt-24v-dist",
      );
    }
  }

  for (const esp of p.esps) {
    route("hdr-+V", `${esp.id}-vsys`, "V5", "ckt-5v-dist");
    route("hdr--V", `${esp.id}-gnd`, "G5", "ckt-5v-dist");
    // Shared GND from PTFIX black to ESP
    route("ptfix-n-feed", `${esp.id}-gnd`, "G24", "ckt-24v-dist");
  }

  for (const c of layout.circuits) {
    if (!c.ports) continue;
    if (c.kind === "pwm_drive") {
      route(c.ports.esp, c.ports.ampIn, c.wireClass, c.id);
      if (c.ports.ampGnd) {
        route(`${c.esp32}-gnd`, c.ports.ampGnd, "G5", c.id);
      }
      // Direct Warm-/Cool- from top entry to OUT-
      if (c.ports.lightReturn) {
        route(c.ports.lightReturn, c.ports.ampOut, c.outClass, c.id);
      }
    } else if (c.kind === "blind_coil" && c.ports.esp && c.ports.relay) {
      // ESP GPIO drives M457V IN directly (no D4184 coil driver).
      route(c.ports.esp, c.ports.relay, c.wireClass, c.id);
    } else if (c.directToEsp && c.ports.esp && c.ports.ceiling) {
      route(c.ports.esp, c.ports.ceiling, c.wireClass, c.id, "utp");
    }
  }

  parts.push(`</g>`);
}

function drawLegend(parts, layout, x, y0) {
  let y = y0;
  parts.push(`<g id="legend" transform="translate(${x},${y})">`);
  parts.push(
    `<text class="title" x="0" y="0" style="font-size:14px">Hardware (verified)</text>`,
  );
  y = 16;
  const psuKey = layout.placement.psuKey;
  const psuLegend =
    psuKey === "xdr_960e_24"
      ? ["Mean Well XDR-960E-24", "96 x 125.2 x 132 mm | 960 W"]
      : psuKey === "ndr_480_24"
        ? ["Mean Well NDR-480-24", "85.5 x 125.2 x 128.5 mm | 480 W"]
        : ["Mean Well NDR-240-24", "63 x 125.2 x 113.5 mm | 240 W"];
  const items = [
    ["Waveshare ESP32-P4-ETH", "78 x 21 mm (drawn 21 x 78)"],
    ["Compact DIN P4 carrier", "42 x 92 x 18 mm"],
    psuLegend,
    ["Mean Well HDR-30-5", "35 x 90 x 54.5 mm"],
    ["D4184 / AOD4184 1-ch", "PCB 34 x 17 | holder 24 x 48"],
    ["UniFi Flex Mini", "107.2 x 70.2 x 21.2 mm"],
    [
      "PTFIX +24V / -24V pair",
      `72.5 x 45.7 mm | 24 ports | ${layout.summary.ptfixPairs || 1} pair(s)`,
    ],
    [
      "ABB DS201 C16 A30",
      `35 x 85 x 69 mm | ${layout.summary.rcboCount || 1}x`,
    ],
    ["Eaton Z-SD230-BS", "44 x 75 x 65 mm | 2.5 modules"],
    ...(layout.placement.relays || []).length
      ? [
          [
            `Hadex M457V x${(layout.placement.relays || []).length}`,
            "147 x 85 x 43 mm | 8-ch SPDT | pending bench test @ 3.3 V",
          ],
        ]
      : [],
    ...(layout.placement.wago221
      ? [["WAGO 221-415 DIN carrier", "PSU isolate | not field TB"]]
      : []),
    ["Load groups", "G1..Gn = independent PSU + PTFIX pair"],
    ["2c White", "Outdoor DimmableLight | left-header"],
    ["4c Warm/Cool", "CCT | Warm left / Cool right"],
    ["Blind dead time", "500 ms between direction changes (firmware)"],
  ];
  for (const [a, b] of items) {
    parts.push(`<text class="legend" x="0" y="${y}">${esc(a)}</text>`);
    parts.push(
      `<text class="sub" x="0" y="${y + 10}" style="font-size:8px">${esc(b)}</text>`,
    );
    y += 24;
  }
  y += 4;
  parts.push(
    `<text class="title" x="0" y="${y}" style="font-size:14px">Wire colours</text>`,
  );
  y += 14;
  for (const [, v] of Object.entries(WIRE_COLORS)) {
    parts.push(
      `<rect x="0" y="${y}" width="14" height="7" fill="${v.color}" rx="1"/>`,
    );
    parts.push(
      `<text class="legend" x="20" y="${y + 7}">${esc(v.label)}</text>`,
    );
    y += 12;
  }
  y += 8;
  parts.push(
    `<text class="title" x="0" y="${y}" style="font-size:14px">Panel ${layout.panel} summary</text>`,
  );
  y += 14;
  const s = layout.summary;
  for (const [k, v] of [
    ["Devices", s.fixtures],
    [
      "Lights / D4184",
      `${s.lights} (${s.cctLights || 0} CCT + ${s.dimmableLights || 0} 2c) / ${s.pwmAmps}`,
    ],
    ["ESP32-P4 boards", s.espCount],
    ["PSUs", `${s.psuCount || 1}x ${String(s.psuModel || "").replace("Mean Well ", "")}`],
    ["PTFIX ports", s.ptfixPorts],
    ["24 V load", `${layout.sizingWatts24V} W`],
    [
      "Enclosure",
      `${s.enclosure.widthMm} x ${s.enclosure.heightMm} x ${s.enclosure.depthMm} mm`,
    ],
    ["GPIO remaps", layout.checks.headerRemapCount],
  ]) {
    parts.push(
      `<text class="legend" x="0" y="${y}"><tspan font-weight="700">${esc(k)}</tspan> | ${esc(String(v))}</text>`,
    );
    y += 12;
  }
  // Wrap footer so it stays inside the legend column (~340 px usable)
  const footerLines = [
    "No DIN field TB. +24V on red PTFIX.",
    "Warm-/Cool- or L- White direct to D4184 OUT-.",
    "Independent PSUs (no parallel). UTP on ESP. 230V bottom.",
  ];
  let fy = y + 10;
  for (const line of footerLines) {
    parts.push(
      `<text class="sub" x="0" y="${fy}" style="font-size:8px">${esc(line)}</text>`,
    );
    fy += 11;
  }
  parts.push(`</g>`);
}

function drawRemapNotes(parts, layout, x, y) {
  parts.push(`<g id="gpio-remap-notes">`);
  parts.push(
    `<text class="zone" x="${x}" y="${y}">GPIO remap onto Waveshare ESP32-P4-ETH header (${layout.remapped.changes.length} adjustments)</text>`,
  );
  parts.push(
    `<text class="sub" x="${x}" y="${y + 12}">Home provisional map used GPIOs not on the 2x20 header (and onboard audio 9-13/53). Remapped to real header pins.</text>`,
  );
  let yy = y + 26;
  for (const ch of layout.remapped.changes) {
    parts.push(
      `<text class="tiny" x="${x}" y="${yy}">${esc(ch.deviceId)} ${esc(ch.role)}: ${ch.from.esp} GPIO${ch.from.gpio} -> ${ch.to.esp} GPIO${ch.to.gpio} | ${esc(ch.reason)}</text>`,
    );
    yy += 9;
  }
  parts.push(`</g>`);
}

function screwTerminal(x, y, label, fill) {
  return [
    `<g class="hit">`,
    `<circle class="screw" cx="${x}" cy="${y}" r="2.1" fill="${fill}"/>`,
    `<circle cx="${x}" cy="${y}" r="0.65" fill="#eceff1"/>`,
    `<text class="micro" x="${x}" y="${y + 5.5}" text-anchor="middle">${esc(label)}</text>`,
    `</g>`,
  ].join("");
}

function esc(s) {
  return String(s ?? "")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/↔/g, "<->")
    .replace(/[−–—]/g, "-")
    .replace(/×/g, "x")
    .replace(/·/g, "|")
    .replace(/…/g, "...")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function dimH(x, y, w, label) {
  return `<g class="dims"><line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#2c3e50" stroke-width="0.8"/>
    <line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>
    <line x1="${x + w}" y1="${y - 4}" x2="${x + w}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>
    <text class="dim" x="${x + w / 2}" y="${y + 11}" text-anchor="middle">${esc(label)}</text></g>`;
}

function dimV(x, y, h, label) {
  return `<g class="dims"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" stroke="#2c3e50" stroke-width="0.8"/>
    <text class="dim" x="${x - 7}" y="${y + h / 2}" text-anchor="middle" transform="rotate(-90 ${x - 7} ${y + h / 2})">${esc(label)}</text></g>`;
}

function roundSvgNumbers(svg) {
  const decl = svg.match(/^<\?xml[^?]*\?>\s*/);
  const head = decl ? decl[0] : "";
  const body = decl ? svg.slice(head.length) : svg;
  const rounded = body.replace(/-?\d+\.\d+/g, (m) => {
    const x = Number(m);
    if (!Number.isFinite(x)) return m;
    const r = Math.round(x * 100) / 100;
    return Number.isInteger(r)
      ? String(r)
      : r.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  });
  return head + rounded;
}
