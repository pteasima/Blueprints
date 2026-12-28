/**
 * Render a panel layout to a true-scale SVG (1 user unit = 1 mm).
 */

import { COMPONENTS, END_MARGIN_MM, SIDE_MARGIN_MM, SIGNAL_COLORS } from "./constants.mjs";

const KIND_FILL = {
  esp32_p4: "#1abc9c",
  pwm_4ch: "#e67e22",
  pwm_8ch: "#d35400",
  psu_24v: "#f1c40f",
  psu_5v: "#f39c12",
  poe_switch: "#2980b9",
  mcb_1p: "#c0392b",
  mcb_2p: "#c0392b",
  rcd_2p: "#8e44ad",
  rcd_4p: "#8e44ad",
  pe_bus: "#27ae60",
  n_bus: "#95a5a6",
  mains_inlet: "#e74c3c",
  tb_bank: "#ecf0f1",
  gap: "transparent",
};

/**
 * @param {string} s
 */
function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * @param {ReturnType<import('./layout.mjs').buildPanelLayout>} layout
 */
export function renderPanelSvg(layout) {
  const W = layout.summary.enclosure.widthMm;
  const H = layout.summary.enclosure.heightMm;
  const pad = 80; // legend / title outside the enclosure
  const legendW = 320;
  const detailH = layout.zones.electronics.detailHeightMm || 0;
  const svgW = W + pad * 2 + legendW;
  // Extra band under the enclosure for the side-profile depth clearance check.
  const svgH = H + pad * 2 + 120 + detailH + 40 + 110;

  const ox = pad;
  const oy = pad + 60;

  /** @type {string[]} */
  const parts = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" data-panel="${layout.panel}" data-provisional="true">`,
  );
  parts.push(`<title>${esc(layout.meta.name)} — DIN-rail schematic</title>`);
  parts.push(`<desc>${esc(layout.banner)}</desc>`);
  parts.push(`<style>
    .title { font: 700 22px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .sub { font: 12px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #5c5c60; }
    .banner { font: 700 11px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #922b21; }
    .dim { font: 10px "IBM Plex Mono", ui-monospace, monospace; fill: #2c3e50; }
    .label { font: 700 9px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .tiny { font: 7px "IBM Plex Mono", ui-monospace, monospace; fill: #2c3e50; }
    .zone { font: 700 11px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .legend { font: 11px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .box { fill: #fbfaf7; stroke: #1c1c1e; stroke-width: 2; }
    .rail { fill: #bdc3c7; stroke: #7f8c8d; stroke-width: 0.6; }
    .mod { stroke: #1c1c1e; stroke-width: 0.7; }
    .barrier { fill: #f5b7b1; stroke: #922b21; stroke-width: 1; stroke-dasharray: 4 2; }
    .wire { fill: none; stroke-width: 0.8; opacity: 0.85; }
    .searchable { }
  </style>`);

  // Title
  parts.push(`<text class="title" x="${ox}" y="${oy - 36}">${esc(layout.meta.name)} · Panel ${layout.panel}</text>`);
  parts.push(
    `<text class="sub" x="${ox}" y="${oy - 18}">${esc(layout.meta.room)}${layout.meta.wall ? ` · ${esc(layout.meta.wall)} ${esc(layout.meta.wallFace || "")}` : " · placement open"}</text>`,
  );
  parts.push(`<text class="banner" x="${ox}" y="${oy - 4}">${esc(layout.banner)}</text>`);

  // Enclosure outer
  parts.push(`<g id="enclosure" data-width-mm="${W}" data-height-mm="${H}">`);
  parts.push(`<rect class="box" x="${ox}" y="${oy}" width="${W}" height="${H}" rx="4"/>`);

  // Dimension callouts — width
  const dimY = oy + H + 18;
  parts.push(dimLine(ox, dimY, ox + W, dimY, `${W} mm outer width`));
  parts.push(
    dimLine(ox + SIDE_MARGIN_MM, dimY + 22, ox + W - SIDE_MARGIN_MM, dimY + 22, `${layout.summary.enclosure.interiorWidthMm} mm interior · ${layout.rail.capacityModules}M · ${layout.rail.widthMm} mm rails`),
  );
  // Height
  parts.push(dimLineVert(ox - 18, oy, oy + H, `${H} mm outer height`));
  parts.push(
    dimLineVert(ox - 40, oy + END_MARGIN_MM, oy + H - END_MARGIN_MM, `${layout.summary.enclosure.interiorHeightMm} mm interior`),
  );

  // Scale bar 100 mm
  const sbX = ox + W - 120;
  const sbY = oy + H + 55;
  parts.push(`<g id="scale-bar" aria-label="100 mm scale">`);
  parts.push(`<line x1="${sbX}" y1="${sbY}" x2="${sbX + 100}" y2="${sbY}" stroke="#1c1c1e" stroke-width="2"/>`);
  parts.push(`<line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="#1c1c1e" stroke-width="2"/>`);
  parts.push(`<line x1="${sbX + 100}" y1="${sbY - 4}" x2="${sbX + 100}" y2="${sbY + 4}" stroke="#1c1c1e" stroke-width="2"/>`);
  parts.push(`<text class="dim" x="${sbX + 50}" y="${sbY + 14}" text-anchor="middle">100 mm</text>`);
  parts.push(`</g>`);

  // Zone layout top → bottom: upper, electronics, barrier, mains
  let y = oy + END_MARGIN_MM;
  const innerX = ox + SIDE_MARGIN_MM;

  y = drawZone(parts, {
    id: "upper",
    label: layout.zones.upper.label,
    heightMm: layout.zones.upper.heightMm,
    rails: layout.zones.upper.rails,
    x: innerX,
    y,
    rail: layout.rail,
    layout,
  });

  y = drawZone(parts, {
    id: "electronics",
    label: layout.zones.electronics.label,
    heightMm: layout.zones.electronics.heightMm,
    rails: layout.zones.electronics.rails,
    x: innerX,
    y,
    rail: layout.rail,
    layout,
    drawPinouts: false,
  });

  // Barrier
  parts.push(
    `<g id="zone-barrier" data-zone="barrier" class="searchable">`,
  );
  parts.push(
    `<rect class="barrier" x="${innerX}" y="${y}" width="${layout.rail.widthMm}" height="${layout.zones.barrier.heightMm}"/>`,
  );
  parts.push(
    `<text class="zone" x="${innerX + 6}" y="${y + 16}">${esc(layout.zones.barrier.label)} · ${layout.zones.barrier.heightMm} mm</text>`,
  );
  parts.push(`</g>`);
  y += layout.zones.barrier.heightMm;

  y = drawZone(parts, {
    id: "mains",
    label: layout.zones.mains.label,
    heightMm: layout.zones.mains.heightMm,
    rails: layout.zones.mains.rails,
    x: innerX,
    y,
    rail: layout.rail,
    layout,
  });

  parts.push(`</g>`); // enclosure

  // Pinout / TB detail below the physical enclosure (does not affect box mm).
  drawDetailBand(parts, {
    layout,
    x: ox,
    y: oy + H + 70,
    widthMm: Math.max(layout.rail.widthMm, W),
  });

  // Schematic wires (simplified orthogonal routes under electronics)
  parts.push(drawGroupWires(layout, ox, oy));

  // Legend + summary table
  const lx = ox + W + 36;
  let ly = oy;
  parts.push(`<g id="legend" transform="translate(${lx}, ${ly})">`);
  parts.push(`<text class="title" x="0" y="0" style="font-size:16px">Legend</text>`);
  ly = 22;
  const legendItems = [
    ["esp32_p4", "ESP32-P4 carrier"],
    ["pwm_8ch", "PWM amp 8 ch"],
    ["pwm_4ch", "PWM amp 4 ch"],
    ["tb_bank", "Terminal blocks"],
    ["psu_24v", "24 V PSU"],
    ["poe_switch", "UniFi PoE switch"],
    ["rcd_2p", "RCD / MCB / bus"],
  ];
  for (const [kind, label] of legendItems) {
    parts.push(`<rect x="0" y="${ly}" width="18" height="12" fill="${KIND_FILL[kind]}" stroke="#1c1c1e" stroke-width="0.5"/>`);
    parts.push(`<text class="legend" x="26" y="${ly + 10}">${esc(label)}</text>`);
    ly += 18;
  }
  ly += 10;
  parts.push(`<text class="title" x="0" y="${ly}" style="font-size:16px">Signal colours</text>`);
  ly += 18;
  for (const [sig, col] of Object.entries(SIGNAL_COLORS)) {
    if (sig === "default") continue;
    parts.push(`<rect x="0" y="${ly}" width="18" height="10" fill="${col}" rx="2"/>`);
    parts.push(`<text class="legend" x="26" y="${ly + 9}">${esc(sig)}</text>`);
    ly += 16;
  }
  ly += 14;
  parts.push(`<text class="title" x="0" y="${ly}" style="font-size:16px">Panel summary</text>`);
  ly += 18;
  const s = layout.summary;
  const rows = [
    ["Fixtures", String(s.fixtures)],
    ["Lights", String(s.lights)],
    ["Switches", String(s.switchDevices)],
    ["Blinds", String(s.blinds)],
    ["Sensors", String(s.sensors)],
    ["PWM channels", String(s.pwmChannels)],
    ["ESP32 boards", String(s.espCount)],
    ["PWM amps", String(s.pwmAmps)],
    ["DIN modules", `${s.dinModulesUsed} / ${s.dinModulesCapacity}`],
    ["Enclosure", `${s.enclosure.widthMm} × ${s.enclosure.heightMm} × ${s.enclosure.depthMm} mm`],
    ["Assumed box", `${s.assumedBoardMm.width} × ${s.assumedBoardMm.height} mm`],
    ["Size check", s.sizeNote],
  ];
  for (const [k, v] of rows) {
    parts.push(`<text class="legend" x="0" y="${ly}"><tspan font-weight="700">${esc(k)}</tspan></text>`);
    parts.push(`<text class="sub" x="0" y="${ly + 12}" style="font-size:10px">${esc(v)}</text>`);
    ly += 28;
  }
  parts.push(`</g>`);

  // Hidden search index
  parts.push(`<g id="search-index" display="none">`);
  for (const f of layout.fixtures) {
    const cable = f.cableNumber != null ? `C${f.cableNumber}` : "";
    parts.push(
      `<text data-id="${esc(f.id)}" data-cable="${esc(cable)}" data-code="${esc(f.deviceCode)}">${esc(f.id)} ${esc(cable)}</text>`,
    );
  }
  parts.push(`</g>`);

  // Side-profile / depth clearance (Mean Well DIN PSU stack vs enclosure).
  const depth = layout.summary.enclosure.depthCheck;
  if (depth) {
    const dx = ox;
    const dy = oy + H + 78;
    const barW = Math.max(80, depth.enclosureDepthMm * 0.6);
    parts.push(`<g id="depth-profile" data-depth-mm="${depth.enclosureDepthMm}" data-ok="${depth.ok}">`);
    parts.push(`<text class="zone" x="${dx}" y="${dy}">Side profile · depth clearance</text>`);
    parts.push(`<rect class="box" x="${dx}" y="${dy + 10}" width="${barW}" height="36" rx="3"/>`);
    parts.push(
      `<text class="dim" x="${dx + 8}" y="${dy + 32}">${depth.enclosureDepthMm} mm ≥ ${depth.requiredMm} mm required</text>`,
    );
    parts.push(
      `<text class="tiny" x="${dx}" y="${dy + 62}">plate ${depth.mountingPlateMm} + DIN rail ${depth.dinRailMm} + ${esc(depth.deepestComponentLabel)} ${depth.deepestComponentMm} + door ${depth.frontDoorClearanceMm}</text>`,
    );
    parts.push(
      `<text class="banner" x="${dx}" y="${dy + 80}">${depth.ok ? "OK" : "TOO SHALLOW"} — ${esc(depth.seriesNote || "")}</text>`,
    );
    parts.push(`</g>`);
  }

  parts.push(`</svg>`);
  return roundSvgNumbers(parts.join("\n"));
}

/**
 * Collapse float noise in numeric SVG attributes / path coords (2 d.p.).
 * Must not touch the XML declaration: rewriting `version="1.0"` → `1` makes
 * Chromium reject the SVG as an `<img>` / CanvasTexture source (blank 3D planes).
 * @param {string} svg
 */
function roundSvgNumbers(svg) {
  const decl = svg.match(/^<\?xml[^?]*\?>\s*/);
  const head = decl ? decl[0] : "";
  const body = decl ? svg.slice(head.length) : svg;
  const rounded = body.replace(/-?\d+\.\d+/g, (m) => {
    const x = Number(m);
    if (!Number.isFinite(x)) return m;
    const r = Math.round(x * 100) / 100;
    // Keep integers clean ("80" not "80.00") when the value is whole.
    return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  });
  return head + rounded;
}

function dimLine(x1, y, x2, y2, label) {
  return [
    `<g class="dims">`,
    `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#2c3e50" stroke-width="0.8"/>`,
    `<line x1="${x1}" y1="${y - 4}" x2="${x1}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>`,
    `<line x1="${x2}" y1="${y - 4}" x2="${x2}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>`,
    `<text class="dim" x="${(x1 + x2) / 2}" y="${y + 12}" text-anchor="middle">${esc(label)}</text>`,
    `</g>`,
  ].join("");
}

function dimLineVert(x, y1, y2, label) {
  return [
    `<g class="dims">`,
    `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#2c3e50" stroke-width="0.8"/>`,
    `<line x1="${x - 4}" y1="${y1}" x2="${x + 4}" y2="${y1}" stroke="#2c3e50" stroke-width="0.8"/>`,
    `<line x1="${x - 4}" y1="${y2}" x2="${x + 4}" y2="${y2}" stroke="#2c3e50" stroke-width="0.8"/>`,
    `<text class="dim" x="${x - 8}" y="${(y1 + y2) / 2}" text-anchor="middle" transform="rotate(-90 ${x - 8} ${(y1 + y2) / 2})">${esc(label)}</text>`,
    `</g>`,
  ].join("");
}

function drawZone(parts, { id, label, heightMm, rails, x, y, rail, layout, drawPinouts }) {
  parts.push(`<g id="zone-${id}" data-zone="${id}" data-height-mm="${heightMm}">`);
  parts.push(
    `<text class="zone" x="${x}" y="${y - 4}">${esc(label)} · ${heightMm} mm · ${rails.length} rail${rails.length === 1 ? "" : "s"}</text>`,
  );

  let ry = y + 20;
  for (const r of rails) {
    const railH = 18;
    parts.push(`<g id="${esc(r.id)}" data-rail="${esc(r.id)}" data-modules="${r.capacityModules}">`);
    parts.push(
      `<rect class="rail" x="${x}" y="${ry}" width="${rail.widthMm}" height="${railH}" rx="1"/>`,
    );
    parts.push(
      `<text class="tiny" x="${x + rail.widthMm - 4}" y="${ry - 2}" text-anchor="end">${r.capacityModules}M · ${rail.widthMm} mm · used ${Math.round(r.usedMm)} mm</text>`,
    );

    for (const item of r.items) {
      if (item.kind === "gap") continue;
      const fill = KIND_FILL[item.kind] || "#bdc3c7";
      const ix = x + item.xMm;
      const ih = item.kind === "poe_switch" ? 28 : 34;
      const iy = ry - (ih - railH) / 2;
      const searchIds = collectSearchIds(item, layout);
      parts.push(
        `<g class="searchable" id="${esc(item.id)}" data-kind="${esc(item.kind)}" data-group="${esc(item.groupId || "")}" data-search="${esc(searchIds.join(" "))}">`,
      );
      parts.push(
        `<rect class="mod" x="${ix}" y="${iy}" width="${item.widthMm}" height="${ih}" fill="${fill}" rx="1.5"/>`,
      );
      const labelText = item.label || item.id;
      parts.push(
        `<text class="label" x="${ix + item.widthMm / 2}" y="${iy + 12}" text-anchor="middle">${esc(truncate(labelText, Math.max(4, Math.floor(item.widthMm / 6))))}</text>`,
      );
      if (item.kind === "tb_bank" && item.meta?.terminals) {
        drawTbDetail(parts, ix, iy, item);
      }
      if (item.kind === "esp32_p4" && drawPinouts && item.meta) {
        drawEspPinout(parts, ix, iy + ih + 2, item.meta, item.widthMm);
      }
      if ((item.kind === "pwm_4ch" || item.kind === "pwm_8ch") && item.meta?.channels) {
        drawAmpChannels(parts, ix, iy, item);
      }
      parts.push(`</g>`);
    }
    parts.push(`</g>`);
    ry += rail.pitchMm;
  }

  parts.push(`</g>`);
  return y + heightMm;
}

function collectSearchIds(item, layout) {
  const ids = [item.id];
  if (item.groupId) ids.push(item.groupId);
  if (item.meta?.terminals) {
    for (const t of item.meta.terminals) {
      ids.push(t.id, t.fixtureId);
      if (t.cableNumber != null) ids.push(`C${t.cableNumber}`, String(t.cableNumber));
      if (t.cableLabel) ids.push(t.cableLabel);
    }
  }
  if (item.meta?.channels) {
    for (const ch of item.meta.channels) {
      ids.push(ch.lightId, ch.cable);
    }
  }
  if (item.meta?.lights) ids.push(...item.meta.lights);
  if (item.meta?.pins) {
    for (const p of item.meta.pins) {
      if (p.fixtureId) ids.push(p.fixtureId);
      if (p.cableNumber != null) ids.push(`C${p.cableNumber}`);
    }
  }
  if (item.meta?.fixtureId) ids.push(item.meta.fixtureId);
  return [...new Set(ids.filter(Boolean))];
}

function truncate(s, n) {
  const t = String(s);
  return t.length <= n ? t : `${t.slice(0, Math.max(1, n - 1))}…`;
}

function drawTbDetail(parts, ix, iy, item) {
  const terminals = item.meta.terminals || [];
  let x = ix + 1;
  for (const t of terminals) {
    const w = t.poles * COMPONENTS.tb.widthMm;
    parts.push(
      `<g class="searchable" data-search="${esc([t.id, t.fixtureId, t.cableLabel, t.cableNumber != null ? `C${t.cableNumber}` : ""].join(" "))}">`,
    );
    parts.push(
      `<rect x="${x}" y="${iy + 16}" width="${w}" height="14" fill="#fff" stroke="#7f8c8d" stroke-width="0.4"/>`,
    );
    parts.push(
      `<text class="tiny" x="${x + w / 2}" y="${iy + 25}" text-anchor="middle">${esc(truncate(t.cableLabel || t.fixtureId, Math.max(3, Math.floor(w / 4))))}</text>`,
    );
    parts.push(`</g>`);
    x += w;
  }
}

function drawEspPinout(parts, ix, iy, group, widthMm) {
  const pins = (group.pins || []).filter((p) => p.signal !== "FREE");
  const show = pins.slice(0, 24);
  const colW = widthMm;
  parts.push(`<g class="pinout" data-esp="${esc(group.id)}">`);
  parts.push(
    `<rect x="${ix}" y="${iy}" width="${colW}" height="${Math.max(28, show.length * 7 + 10)}" fill="#e8f8f5" stroke="#1abc9c" stroke-width="0.5" rx="2"/>`,
  );
  parts.push(`<text class="tiny" x="${ix + 3}" y="${iy + 8}">${esc(group.id)} pinout (${esc(group.ethPort)})</text>`);
  show.forEach((p, i) => {
    const col = SIGNAL_COLORS[p.signal] || SIGNAL_COLORS.default;
    const yy = iy + 16 + i * 7;
    parts.push(`<rect x="${ix + 3}" y="${yy - 5}" width="6" height="5" fill="${col}" rx="1"/>`);
    parts.push(
      `<text class="tiny" x="${ix + 12}" y="${yy}" data-search="${esc([p.pin, p.signal, p.fixtureId, p.cableNumber != null ? `C${p.cableNumber}` : ""].join(" "))}">${esc(p.pin)} ${esc(p.signal)}${p.fixtureId ? ` → ${esc(p.fixtureId)}` : ""}</text>`,
    );
  });
  if (pins.length > show.length) {
    parts.push(
      `<text class="tiny" x="${ix + 3}" y="${iy + 16 + show.length * 7}">+${pins.length - show.length} more</text>`,
    );
  }
  parts.push(`</g>`);
}

function drawAmpChannels(parts, ix, iy, item) {
  const ch = item.meta.channels || [];
  parts.push(
    `<text class="tiny" x="${ix + item.widthMm / 2}" y="${iy + 22}" text-anchor="middle">${ch.length} ch</text>`,
  );
  if (ch[0]) {
    parts.push(
      `<text class="tiny" x="${ix + item.widthMm / 2}" y="${iy + 30}" text-anchor="middle">${esc(truncate(ch.map((c) => c.cable).filter((v, i, a) => a.indexOf(v) === i).join(" "), Math.floor(item.widthMm / 5)))}</text>`,
    );
  }
}

function drawDetailBand(parts, { layout, x, y, widthMm }) {
  const cardH = layout.zones.electronics.detailCardMm || 110;
  parts.push(
    `<g id="zone-electronics-detail" data-zone="electronics-detail" data-height-mm="${layout.zones.electronics.detailHeightMm || 0}">`,
  );
  parts.push(
    `<text class="zone" x="${x}" y="${y - 4}">Wiring detail · ESP pinouts, PWM map, terminal blocks</text>`,
  );

  let cy = y;
  for (const g of layout.groups) {
    parts.push(
      `<g class="searchable" id="detail-${esc(g.id)}" data-search="${esc([g.id, g.ethPort, ...g.lights, ...g.terminals.map((t) => t.fixtureId)].join(" "))}">`,
    );
    parts.push(
      `<rect x="${x}" y="${cy}" width="${widthMm}" height="${cardH - 6}" fill="#f4fbf9" stroke="#1abc9c" stroke-width="1" rx="3"/>`,
    );
    parts.push(
      `<text class="label" x="${x + 8}" y="${cy + 14}">${esc(g.id)} · Ethernet ${esc(g.ethPort)} · ${g.channelCount} PWM ch · ${g.amps.length} amp(s) · ${g.terminals.length} TB</text>`,
    );

    // Pin columns
    const pins = g.pins.filter((p) => p.signal !== "FREE");
    const colX = x + 8;
    const colY = cy + 22;
    const colW = Math.min(280, widthMm * 0.42);
    pins.slice(0, 28).forEach((p, i) => {
      const row = i % 14;
      const col = Math.floor(i / 14);
      const px = colX + col * (colW / 2);
      const py = colY + row * 5.5;
      const color = SIGNAL_COLORS[p.signal] || SIGNAL_COLORS.default;
      parts.push(`<rect x="${px}" y="${py - 4}" width="5" height="4" fill="${color}" rx="0.5"/>`);
      parts.push(
        `<text class="tiny searchable" data-search="${esc([p.pin, p.signal, p.fixtureId, p.cableNumber != null ? `C${p.cableNumber}` : ""].join(" "))}" x="${px + 7}" y="${py}">${esc(p.pin)} ${esc(p.signal)}${p.fixtureId ? ` ${esc(p.fixtureId)}` : ""}</text>`,
      );
    });

    // Amp channel map
    let ax = x + colW + 16;
    for (const amp of g.amps) {
      const aw = Math.min(120, (widthMm - colW - 40) / Math.max(1, g.amps.length));
      parts.push(
        `<g class="searchable" data-search="${esc([amp.id, ...amp.channels.map((c) => `${c.lightId} ${c.cable}`)].join(" "))}">`,
      );
      parts.push(
        `<rect x="${ax}" y="${cy + 22}" width="${aw - 4}" height="${cardH - 36}" fill="${amp.kind === "pwm_8ch" ? "#d35400" : "#e67e22"}" opacity="0.2" stroke="#d35400" rx="2"/>`,
      );
      parts.push(`<text class="tiny" x="${ax + 4}" y="${cy + 32}">${esc(amp.id)}</text>`);
      amp.channels.forEach((ch, i) => {
        parts.push(
          `<text class="tiny" x="${ax + 4}" y="${cy + 42 + i * 6}">IN${ch.index} GPIO${ch.gpio} ${esc(ch.signal)} ${esc(ch.cable)}</text>`,
        );
      });
      parts.push(`</g>`);
      ax += aw;
    }

    // TB list
    let tx = x + 8;
    const ty = cy + cardH - 22;
    for (const t of g.terminals) {
      const tw = Math.max(36, t.poles * COMPONENTS.tb.widthMm);
      parts.push(
        `<g class="searchable" data-search="${esc([t.id, t.fixtureId, t.cableLabel, t.cableNumber != null ? `C${t.cableNumber}` : ""].join(" "))}">`,
      );
      parts.push(
        `<rect x="${tx}" y="${ty}" width="${tw}" height="14" fill="#fff" stroke="#7f8c8d" stroke-width="0.5" rx="1"/>`,
      );
      parts.push(
        `<text class="tiny" x="${tx + tw / 2}" y="${ty + 10}" text-anchor="middle">${esc(truncate(t.cableLabel || t.fixtureId, Math.floor(tw / 4)))}</text>`,
      );
      parts.push(`</g>`);
      tx += tw + 2;
      if (tx > x + widthMm - 40) break;
    }

    // Routed schematic wires for this group (ESP → amp → TB)
    let wy = cy + 18;
    for (const w of g.wires.filter((w) => w.signal.startsWith("PWM")).slice(0, 12)) {
      const col = SIGNAL_COLORS[w.signal] || SIGNAL_COLORS.default;
      parts.push(
        `<path class="wire searchable" id="${esc(w.id)}" data-search="${esc([w.id, w.fixtureId, w.cableNumber != null ? `C${w.cableNumber}` : "", w.signal, w.from, w.to].join(" "))}" d="M ${x + widthMm - 90} ${wy} h 70" stroke="${col}"/>`,
      );
      parts.push(
        `<text class="tiny" x="${x + widthMm - 88}" y="${wy - 1}" fill="${col}">${esc(w.signal)} ${esc(w.fixtureId || "")}</text>`,
      );
      wy += 5;
    }

    parts.push(`</g>`);
    cy += cardH;
  }

  parts.push(`</g>`);
  return cy;
}

/**
 * Lightweight eth trunk marks (detail cards hold the real pin wires).
 */
function drawGroupWires(layout, ox, oy) {
  const parts = [`<g id="wires-eth" opacity="0.7">`];
  const y0 = oy + END_MARGIN_MM + 8;
  const x0 = ox + SIDE_MARGIN_MM;
  for (let i = 0; i < layout.groups.length; i++) {
    const g = layout.groups[i];
    parts.push(
      `<path class="wire searchable" data-search="${esc([g.id, g.ethPort, "ETH"].join(" "))}" d="M ${x0 + 4} ${y0 + i * 5} h 60" stroke="${SIGNAL_COLORS.ETH}" stroke-dasharray="2 2"/>`,
    );
  }
  parts.push(`</g>`);
  return parts.join("\n");
}
