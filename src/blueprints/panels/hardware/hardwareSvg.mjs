/**
 * Real-hardware Panel 3 SVG — 1 user unit = 1 mm.
 * Components drawn from verified catalogue dimensions; wires use orthogonal
 * Manhattan routes through horizontal duct bands between DIN rails.
 */

import { WIRE_COLORS } from "./catalogue.mjs";

/**
 * @param {ReturnType<import('./panel3Layout.mjs').buildPanel3HardwareLayout>} layout
 */
export function renderPanel3HardwareSvg(layout) {
  const p = layout.placement;
  const W = p.enclosure.widthMm;
  const H = p.enclosure.heightMm;
  const pad = 90;
  const legendW = 400;
  const remapH = 80 + layout.remapped.changes.length * 11;
  const svgW = W + pad * 2 + legendW;
  const svgH = H + pad * 2 + 160 + remapH;

  const ox = pad;
  const oy = pad + 50;

  /** @type {string[]} */
  const parts = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" data-panel="3" data-hardware="1" data-provisional="true">`,
  );
  parts.push(`<title>Rozvaděč 3 — real-hardware pin-level schematic</title>`);
  parts.push(`<desc>${esc(layout.banner)}</desc>`);
  parts.push(`<defs>
    <pattern id="louver" width="4" height="6" patternUnits="userSpaceOnUse">
      <rect x="0" y="1" width="4" height="1.2" fill="#9e9e9e" opacity="0.55"/>
    </pattern>
    <pattern id="pe-stripe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="3" height="6" fill="#FDD835"/>
      <rect x="3" width="3" height="6" fill="#2E7D32"/>
    </pattern>
    <marker id="arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0,0 L6,3 L0,6 Z" fill="#455A64"/>
    </marker>
  </defs>`);
  parts.push(`<style>
    .title { font: 700 20px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .sub { font: 11px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #5c5c60; }
    .banner { font: 700 10px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #922b21; }
    .zone { font: 700 10px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .label { font: 700 7.5px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .tiny { font: 5.5px "IBM Plex Mono", ui-monospace, monospace; fill: #37474f; }
    .micro { font: 4.5px "IBM Plex Mono", ui-monospace, monospace; fill: #455A64; }
    .callout { font: 2.1px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .wago-label { font: 1.85px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; letter-spacing: -0.04px; }
    .wago-code { font: 1.9px "IBM Plex Mono", ui-monospace, monospace; }
    .dim { font: 9px "IBM Plex Mono", ui-monospace, monospace; fill: #2c3e50; }
    .legend { font: 10px "IBM Plex Sans", "Segoe UI", sans-serif; fill: #1c1c1e; }
    .box { fill: #f7f6f2; stroke: #1c1c1e; stroke-width: 2; }
    .rail { fill: #cfd8dc; stroke: #78909c; stroke-width: 0.5; }
    .duct { fill: #eceff1; stroke: #90a4ae; stroke-width: 0.6; stroke-dasharray: 3 2; }
    .barrier { fill: #f5b7b1; stroke: #922b21; stroke-width: 1; stroke-dasharray: 4 2; }
    .mod { stroke: #1c1c1e; stroke-width: 0.6; }
    .wire { fill: none; stroke-width: 0.7; opacity: 0.92; cursor: pointer; }
    .wire.eth { stroke-width: 1.4; stroke-dasharray: 3 1.5; }
    .wire.utp { stroke-width: 0.55; stroke-dasharray: 2 1.2; }
    .hit { cursor: pointer; }
    .pin-dot { stroke: #263238; stroke-width: 0.3; }
    .screw { fill: #b0bec5; stroke: #546e7a; stroke-width: 0.25; }
    .searchable { }
  </style>`);

  parts.push(
    `<text class="title" x="${ox}" y="${oy - 34}">${esc(layout.meta.name)} · Panel 3 · real hardware</text>`,
  );
  parts.push(
    `<text class="sub" x="${ox}" y="${oy - 18}">${esc(layout.meta.room)} · ${layout.sizingWatts24V} W @ 24 V · NDR-240-24 + HDR-30-5 · Flex Mini · ${layout.summary.pwmAmps}× D4184 · Waveshare ESP32-P4-ETH</text>`,
  );
  parts.push(`<text class="banner" x="${ox}" y="${oy - 4}">${esc(layout.banner)}</text>`);

  parts.push(`<g id="enclosure" data-width-mm="${W}" data-height-mm="${H}" transform="translate(${ox},${oy})">`);
  parts.push(`<rect class="box" x="0" y="0" width="${W}" height="${H}" rx="3"/>`);

  drawZones(parts, p);
  drawWires(parts, p, layout);
  drawField(parts, p, layout);
  drawUpper(parts, p, layout);
  drawElectronics(parts, p, layout);
  drawMains(parts, p, layout);

  parts.push(`</g>`);

  parts.push(dimH(ox, oy + H + 16, W, `${W} mm outer`));
  parts.push(dimV(ox - 16, oy, H, `${H} mm outer`));

  const sbX = ox + W - 110;
  const sbY = oy + H + 48;
  parts.push(`<g id="scale-bar"><line x1="${sbX}" y1="${sbY}" x2="${sbX + 100}" y2="${sbY}" stroke="#1c1c1e" stroke-width="2"/>
    <line x1="${sbX}" y1="${sbY - 4}" x2="${sbX}" y2="${sbY + 4}" stroke="#1c1c1e" stroke-width="2"/>
    <line x1="${sbX + 100}" y1="${sbY - 4}" x2="${sbX + 100}" y2="${sbY + 4}" stroke="#1c1c1e" stroke-width="2"/>
    <text class="dim" x="${sbX + 50}" y="${sbY + 14}" text-anchor="middle">100 mm</text></g>`);

  drawLegend(parts, layout, ox + W + 40, oy);
  drawRemapNotes(parts, layout, ox, oy + H + 70);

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

function drawZones(parts, p) {
  for (const [id, z] of Object.entries(p.zones)) {
    parts.push(`<g id="zone-${id}" data-zone="${id}">`);
    parts.push(
      `<text class="zone" x="8" y="${z.y - 3}">${esc(z.label)} · ${Math.round(z.heightMm)} mm</text>`,
    );
    if (id === "barrier") {
      parts.push(
        `<rect class="barrier" x="25" y="${z.y}" width="${p.railWidthMm}" height="${z.heightMm}"/>`,
      );
    }
    parts.push(`</g>`);
  }
  const ductYs = [
    p.zones.field.y + p.zones.field.heightMm,
    p.zones.upper.y + p.zones.upper.heightMm,
    p.zones.electronics.y + p.zones.electronics.heightMm,
  ];
  ductYs.forEach((ductY, i) => {
    parts.push(
      `<rect class="duct" id="duct-${i}" x="20" y="${ductY}" width="${p.railWidthMm + 10}" height="${p.ductMm}" rx="2"/>`,
    );
    parts.push(
      `<text class="micro" x="24" y="${ductY + 12}">slotted cable duct · horizontal wireway</text>`,
    );
  });
}

function drawField(parts, p, layout) {
  parts.push(`<g id="zone-field-content">`);
  const seenRails = new Set();
  for (const tb of p.tbs) {
    if (!seenRails.has(tb.railIndex)) {
      seenRails.add(tb.railIndex);
      parts.push(
        `<rect class="rail" x="25" y="${tb.y + tb.h / 2 - 9}" width="${p.railWidthMm}" height="18" rx="1"/>`,
      );
    }
    drawWagoBank(parts, tb, layout);
  }
  drawJumperCombs(parts, p);
  parts.push(
    `<text class="micro" x="30" y="${p.zones.field.y + 14}">CYKY 4×1.5 / 4×2.5 light cables only · exit upward · UTP lands on ESP screws (no WAGO)</text>`,
  );
  parts.push(`</g>`);
}

function drawUpper(parts, p, layout) {
  parts.push(`<g id="zone-upper-content">`);
  const u = p.unifi;
  parts.push(
    `<g class="searchable hit" id="${u.id}" data-kind="poe_switch" data-search="unifi flex mini usw-flex-mini">`,
  );
  parts.push(`<rect class="mod" x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" fill="#263238" rx="2"/>`);
  parts.push(`<rect x="${u.x + 4}" y="${u.y + 4}" width="${u.w - 8}" height="14" fill="#37474f" rx="1"/>`);
  parts.push(
    `<text class="label" x="${u.x + u.w / 2}" y="${u.y + 14}" text-anchor="middle" fill="#eceff1">UniFi Flex Mini</text>`,
  );
  parts.push(
    `<text class="micro" x="${u.x + u.w / 2}" y="${u.y + 24}" text-anchor="middle" fill="#b0bec5">USW-Flex-Mini · ${u.w} × ${u.h} × ${u.d} mm · 5× GbE · PoE IN on P1 · no PoE out</text>`,
  );
  const portPitch = (u.w - 20) / 4;
  const portRoles = Array.from({ length: 5 }, (_, i) => {
    if (i === 0) return "P1 PoE IN · RS-1 uplink";
    const esp = layout.placement.esps[i - 1];
    if (esp) return `P${i + 1} · ESP #${esp.index}`;
    return `P${i + 1} Spare`;
  });
  for (let i = 0; i < 5; i++) {
    const px = u.x + 10 + i * portPitch;
    const py = u.y + u.h - 14;
    const fill = i === 0 ? "#e65100" : i <= layout.placement.esps.length ? "#1b5e20" : "#455A64";
    parts.push(
      `<g class="hit" data-port="unifi-P${i + 1}" data-search="${esc(portRoles[i])}" data-circuit="${i === 0 ? "ckt-eth-uplink" : i <= layout.placement.esps.length ? `ckt-eth-${layout.placement.esps[i - 1].id}` : ""}">`,
    );
    // RJ45 to scale (~11.5 × 8 mm face)
    parts.push(
      `<rect x="${px - 5.75}" y="${py}" width="11.5" height="8" fill="${fill}" stroke="#a5d6a7" stroke-width="0.3" rx="0.5"/>`,
    );
    parts.push(
      `<text class="micro" x="${px}" y="${py - 1}" text-anchor="middle" fill="#c8e6c9">P${i + 1}</text>`,
    );
    // Role text above the jack row so it never sits in the duct / wire tangle.
    parts.push(
      `<text class="callout" x="${px}" y="${u.y + 36 + (i % 2) * 3}" text-anchor="middle" fill="#cfd8dc">${esc(portRoles[i])}</text>`,
    );
    parts.push(`</g>`);
  }
  parts.push(`</g>`);

  const n = p.ndr;
  parts.push(
    `<g class="searchable hit" id="${n.id}" data-kind="psu_24v" data-search="mean well ndr-240-24" data-circuit="ckt-24v-dist">`,
  );
  parts.push(`<rect class="mod" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="#eceff1" rx="1.5"/>`);
  parts.push(`<rect x="${n.x + 3}" y="${n.y + 22}" width="8" height="${n.h - 44}" fill="url(#louver)"/>`);
  parts.push(`<rect x="${n.x + n.w - 11}" y="${n.y + 22}" width="8" height="${n.h - 44}" fill="url(#louver)"/>`);
  parts.push(
    `<text class="label" x="${n.x + n.w / 2}" y="${n.y + 14}" text-anchor="middle">Mean Well NDR-240-24</text>`,
  );
  parts.push(
    `<text class="tiny" x="${n.x + n.w / 2}" y="${n.y + 24}" text-anchor="middle">24 V / 10 A · 240 W</text>`,
  );
  parts.push(
    `<text class="micro" x="${n.x + n.w / 2}" y="${n.y + 32}" text-anchor="middle">${n.w} × ${n.h} × ${n.d} mm</text>`,
  );
  for (const [i, name] of ["-V", "-V", "+V", "+V"].entries()) {
    const tx = n.x + 10 + i * 12;
    parts.push(screwTerminal(tx, n.y + 40, name, name.startsWith("+") ? "#C62828" : "#212121"));
  }
  parts.push(`<circle cx="${n.x + n.w / 2}" cy="${n.y + 58}" r="3" fill="#2E7D32"/><text class="micro" x="${n.x + n.w / 2 + 10}" y="${n.y + 60}">DC OK</text>`);
  parts.push(`<text class="micro" x="${n.x + n.w / 2}" y="${n.y + 72}" text-anchor="middle">V ADJ</text>`);
  for (const [i, name] of [
    ["FG", "url(#pe-stripe)"],
    ["AC/N", "#1E5AA8"],
    ["AC/L", "#8B4513"],
  ].entries()) {
    const tx = n.x + 14 + i * 16;
    parts.push(screwTerminal(tx, n.y + n.h - 14, name[0], name[1]));
  }
  parts.push(`</g>`);

  const h = p.hdr;
  parts.push(
    `<g class="searchable hit" id="${h.id}" data-kind="psu_5v" data-search="mean well hdr-30-5" data-circuit="ckt-5v-dist">`,
  );
  parts.push(`<rect class="mod" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" fill="#fff8e1" rx="1.5"/>`);
  parts.push(
    `<text class="label" x="${h.x + h.w / 2}" y="${h.y + 12}" text-anchor="middle">HDR-30-5</text>`,
  );
  parts.push(
    `<text class="tiny" x="${h.x + h.w / 2}" y="${h.y + 22}" text-anchor="middle">5 V / 3 A · 15 W</text>`,
  );
  parts.push(
    `<text class="micro" x="${h.x + h.w / 2}" y="${h.y + 30}" text-anchor="middle">${h.w} × ${h.h} × ${h.d} mm</text>`,
  );
  parts.push(screwTerminal(h.x + 10, h.y + 42, "+V", "#EF6C00"));
  parts.push(screwTerminal(h.x + 24, h.y + 42, "-V", "#424242"));
  parts.push(screwTerminal(h.x + 10, h.y + h.h - 14, "L", "#8B4513"));
  parts.push(screwTerminal(h.x + 24, h.y + h.h - 14, "N", "#1E5AA8"));
  parts.push(`</g>`);
  parts.push(`</g>`);
}

function drawElectronics(parts, p, layout) {
  parts.push(`<g id="zone-electronics-content">`);
  for (let i = 0; i < p.groups.length; i++) {
    const esp = p.esps[i];
    if (!esp) continue;
    parts.push(
      `<rect class="rail" x="25" y="${esp.y + esp.h / 2 - 9}" width="${p.railWidthMm}" height="18" rx="1"/>`,
    );
  }

  for (const esp of p.esps) {
    drawEspCarrier(parts, esp, layout);
  }
  for (const pwm of p.pwms) {
    drawD4184(parts, pwm, layout);
  }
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
  // Narrow tall DIN carrier
  parts.push(
    `<rect class="mod" x="${esp.x}" y="${esp.y}" width="${esp.w}" height="${esp.h}" fill="#e8f5e9" rx="1.5"/>`,
  );
  parts.push(
    `<text class="micro" x="${esp.x + esp.w / 2}" y="${esp.y + esp.h + 5}" text-anchor="middle">${esc(esp.carrier.label)} · ${esp.w} × ${esp.h} mm</text>`,
  );

  // Board face: 21 × 78 (narrow × tall) — datasheet 78 × 21 oriented vertically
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
    `<text class="micro" x="${bx + bw / 2}" y="${by + 11}" text-anchor="middle" fill="#cfd8dc">P4</text>`,
  );
  // RJ45 at top of board
  parts.push(
    `<rect x="${bx + 3}" y="${by + 16}" width="${bw - 6}" height="10" fill="#212121" stroke="#9e9e9e" stroke-width="0.3" rx="0.5"/>`,
  );
  parts.push(
    `<text class="micro" x="${bx + bw / 2}" y="${by + 23}" text-anchor="middle" fill="#a5d6a7">RJ45</text>`,
  );
  // USB-C near bottom
  parts.push(
    `<rect x="${bx + bw / 2 - 4}" y="${by + bh - 5}" width="8" height="3" fill="#b0bec5" rx="0.5"/>`,
  );
  parts.push(
    `<text class="tiny" x="${esp.x + esp.w / 2}" y="${esp.y - 2}" text-anchor="middle" fill="#1b5e20">${esc(esp.id)} · ${esc(board.model)} · 21×78 · ETH P${esp.ethPort}</text>`,
  );

  const pitch = esp.carrier.terminalPitchMm;
  const pinStartY = esp.y + 6;
  for (const [side, pins, x] of [
    ["left", board.headerPins.left, esp.x + 3],
    ["right", board.headerPins.right, esp.x + esp.w - 3],
  ]) {
    pins.forEach((pin, i) => {
      const py = pinStartY + i * pitch;
      const used = [...(layout.remapped.usedByEsp.get(esp.id) || [])].includes(pin.gpio);
      const circ = layout.circuits.find(
        (c) => c.esp32 === esp.id && c.gpio === pin.gpio,
      );
      const fill = pin.gpio == null ? "#90a4ae" : used ? "#ffecb3" : "#fafafa";
      const full = circ
        ? pinCalloutFull(circ, pin)
        : pin.gpio == null
          ? `${esp.id} pin ${pin.pin} · ${pin.name}${pin.note ? ` · ${pin.note}` : ""}`
          : `${esp.id} pin ${pin.pin} · ${pin.name} (free)`;
      parts.push(
        `<g class="hit" data-port="${esc(esp.id)}-pin${pin.pin}" data-gpio="${pin.gpio ?? ""}" data-circuit="${esc(circ?.id || "")}" data-search="${esc([esp.id, pin.name, circ?.deviceId, full].filter(Boolean).join(" "))}">`,
      );
      parts.push(`<circle class="screw" cx="${x}" cy="${py}" r="1.4" fill="${fill}"/>`);
      // Used pins get the full human label; free / power pins stay short so
      // adjacent 4 mm rows never paint over each other.
      const short = pin.gpio == null
        ? `${pin.pin} ${pin.name}`
        : used
          ? full
          : `${pin.pin} ${pin.name}`;
      const calloutX = side === "left" ? esp.x - 3 : esp.x + esp.w + 3;
      const anchor = side === "left" ? "end" : "start";
      const stagger = (i % 2) * 1.1;
      parts.push(
        `<text class="callout" x="${calloutX}" y="${py + 0.7 + stagger}" text-anchor="${anchor}">${esc(short)}</text>`,
      );
      parts.push(`</g>`);
    });
  }
  parts.push(`</g>`);
}

function pinCalloutFull(circ, pin) {
  if (circ.kind === "pwm_drive") {
    const color = circ.color === "warm" ? "Warm" : "Cool";
    return `GPIO ${circ.gpio} → ${circ.pwmModule} TRIG · ${circ.roomName} ${color} (${circ.amps} A)`;
  }
  if (circ.kind === "switch") {
    return `GPIO ${circ.gpio} ← UTP ${circ.roomName} ${circ.signal || circ.role} · ${circ.deviceId}`;
  }
  if (circ.kind === "contact") {
    return `GPIO ${circ.gpio} ← UTP ${circ.roomName} ${circ.objectType} · ${circ.deviceId}`;
  }
  if (circ.kind === "mmwave") {
    return `GPIO ${circ.gpio} ↔ UTP ${circ.roomName} mmWave ${circ.role} · ${circ.deviceId}`;
  }
  return `GPIO ${pin.gpio} · ${pin.name}`;
}

function drawD4184(parts, pwm, layout) {
  const circ = pwm.channels[0] || pwm.circuit;
  const colorLabel = pwm.color === "warm" ? "Warm" : "Cool";
  const search = [
    pwm.id,
    "d4184",
    "aod4184",
    pwm.deviceId,
    pwm.roomName,
    colorLabel,
  ]
    .filter(Boolean)
    .join(" ");
  parts.push(
    `<g class="searchable hit" id="${esc(pwm.id)}" data-kind="d4184" data-search="${esc(search)}" data-amp="${esc(pwm.id)}" data-circuit="${esc(circ?.id || "")}">`,
  );
  parts.push(
    `<rect class="mod" x="${pwm.x}" y="${pwm.y}" width="${pwm.w}" height="${pwm.h}" fill="${pwm.color === "warm" ? "#fff8e1" : "#e3f2fd"}" rx="1"/>`,
  );
  // PCB inset (34×17 scaled into holder)
  const pcbW = Math.min(18, pwm.w - 4);
  const pcbH = Math.min(30, pwm.h - 8);
  parts.push(
    `<rect x="${pwm.x + (pwm.w - pcbW) / 2}" y="${pwm.y + 6}" width="${pcbW}" height="${pcbH}" fill="#37474f" stroke="#90a4ae" stroke-width="0.3" rx="0.5"/>`,
  );
  parts.push(
    `<text class="micro" x="${pwm.x + pwm.w / 2}" y="${pwm.y + 2.8}" text-anchor="middle">D4184</text>`,
  );
  // Compact face label — room/channel lives on the module body to avoid
  // colliding with the next DIN row beneath.
  parts.push(
    `<text class="callout" x="${pwm.x + pwm.w / 2}" y="${pwm.y + pcbH / 2 + 8}" text-anchor="middle" fill="#eceff1">${esc(colorLabel)}</text>`,
  );
  parts.push(
    `<text class="callout" x="${pwm.x + pwm.w / 2}" y="${pwm.y + pwm.h + 3}" text-anchor="middle">${esc((pwm.roomName || "").replace(/^\d+\.\d+\s*/, "").slice(0, 14))} · GPIO ${pwm.gpio}</text>`,
  );

  // 5 terminals
  const term = (key, x, y, name, fill, circuitId) => {
    parts.push(
      `<g class="hit" data-port="${esc(pwm.id)}-${esc(key)}" data-circuit="${esc(circuitId || circ?.id || "")}" data-search="${esc(`${pwm.id} ${name} ${search}`)}">`,
    );
    parts.push(`<circle class="screw" cx="${x}" cy="${y}" r="1.35" fill="${fill}"/>`);
    parts.push(
      `<text class="micro" x="${x + (key === "OUT-" || key.startsWith("24") ? 0 : 3)}" y="${y + (key.startsWith("24") ? -2 : 1.1)}" text-anchor="${key === "OUT-" ? "end" : key.startsWith("24") ? "middle" : "start"}">${esc(name)}</text>`,
    );
    parts.push(`</g>`);
  };
  term("PWM", pwm.x + 3, pwm.y + 12, "PWM", pwm.color === "warm" ? "#F9A825" : "#00ACC1");
  term("GND", pwm.x + 3, pwm.y + 28, "GND", "#424242");
  term("24V+", pwm.x + pwm.w / 2 - 4, pwm.y + 4, "24V+", "#C62828", "ckt-24v-dist");
  term("24V-", pwm.x + pwm.w / 2 + 4, pwm.y + 4, "24V−", "#212121", "ckt-24v-dist");
  term("OUT-", pwm.x + pwm.w - 3, pwm.y + pwm.h / 2, "OUT−", pwm.color === "warm" ? "#FF8F00" : "#1565C0");
  parts.push(`</g>`);
}

/**
 * Real individual WAGO 2002 slices at 5.2 mm pitch.
 * Labels hang UPWARD (toward ceiling exit) — zero truncation.
 */
function drawWagoBank(parts, tb, layout) {
  const slices = tb.slices || [];
  const devices = (tb.devices || []).map((d) => d.blueprintsId).join(" ");
  const room = (tb.devices || [])[0]?.roomName || "";
  const cable =
    tb.cableNumber != null ? `Cable #${tb.cableNumber}` : "Cable (unnumbered)";
  const pitch = 5.2;
  parts.push(
    `<g class="searchable hit" id="${esc(tb.id)}" data-kind="tb_bank" data-search="${esc([tb.id, cable, devices, room].join(" "))}" data-tb="${esc(tb.id)}" data-id="${esc(tb.id)}">`,
  );
  parts.push(
    `<rect x="${tb.x - 1.5}" y="${tb.y}" width="1.5" height="${tb.h}" fill="#546e7a"/>`,
  );
  parts.push(
    `<rect x="${tb.x + tb.w}" y="${tb.y}" width="1.5" height="${tb.h}" fill="#546e7a"/>`,
  );

  slices.forEach((slice, i) => {
    const cx = tb.x + i * pitch + pitch / 2;
    const x0 = tb.x + i * pitch;
    const body = slice.housing?.body || "#B0BEC5";
    const tcol = slice.housing?.text || "#1c1c1e";
    parts.push(
      `<g class="hit wago-slice" data-port="${esc(tb.id)}-${esc(slice.label)}" data-circuit="${esc(slice.circuitId || "")}" data-search="${esc([tb.id, slice.label, slice.fullLabel, devices].join(" "))}" data-id="${esc(devices)}">`,
    );
    parts.push(
      `<rect x="${x0 + 0.15}" y="${tb.y}" width="${pitch - 0.3}" height="${tb.h}" fill="${body}" stroke="#37474f" stroke-width="0.25" rx="0.3"/>`,
    );
    parts.push(
      `<rect x="${x0 + 1.1}" y="${tb.y + 3}" width="${pitch - 2.2}" height="5" fill="#eceff1" stroke="#546e7a" stroke-width="0.2" rx="0.3"/>`,
    );
    parts.push(
      `<rect x="${x0 + 1.6}" y="${tb.y + 4.2}" width="${pitch - 3.2}" height="1.6" fill="#90a4ae"/>`,
    );
    parts.push(
      `<rect x="${x0 + 1.4}" y="${tb.y + tb.h / 2 - 3}" width="${pitch - 2.8}" height="6" fill="#FF6D00" stroke="#E65100" stroke-width="0.2" rx="0.4"/>`,
    );
    parts.push(
      `<rect x="${x0 + 1.1}" y="${tb.y + tb.h - 8}" width="${pitch - 2.2}" height="5" fill="#eceff1" stroke="#546e7a" stroke-width="0.2" rx="0.3"/>`,
    );
    parts.push(
      `<text class="wago-code" x="${cx}" y="${tb.y + tb.h - 10}" text-anchor="middle" fill="${tcol}">${esc(slice.label)}</text>`,
    );
    // Labels hang UPWARD (rotate −90 so text reads toward ceiling)
    const labelX = cx + ((i % 2) * 0.15 - 0.075);
    const labelY = tb.y - 4;
    parts.push(
      `<text class="wago-label" x="${labelX}" y="${labelY}" text-anchor="start" transform="rotate(-90 ${labelX} ${labelY})">${esc(slice.fullLabel)}</text>`,
    );
    parts.push(`</g>`);
  });
  parts.push(`</g>`);
}

function drawJumperCombs(parts, p) {
  const pitch = 5.2;
  for (const tb of p.tbs) {
    const slices = tb.slices || [];
    let runStart = null;
    const flush = (from, to) => {
      if (from == null || to < from) return;
      const x1 = tb.x + from * pitch + 0.8;
      const x2 = tb.x + (to + 1) * pitch - 0.8;
      const y = tb.y + 1.2;
      parts.push(
        `<rect class="jumper-comb" x="${x1}" y="${y}" width="${x2 - x1}" height="2.2" fill="#b71c1c" stroke="#7f0000" stroke-width="0.3" rx="0.4" data-tb="${esc(tb.id)}" data-search="jumper 24V ${esc(tb.id)}"/>`,
      );
    };
    slices.forEach((s, i) => {
      if (s.busJumper) {
        if (runStart == null) runStart = i;
      } else {
        flush(runStart, i - 1);
        runStart = null;
      }
    });
    flush(runStart, slices.length - 1);
  }
}

function drawMains(parts, p) {
  parts.push(`<g id="zone-mains-content">`);
  const r = p.rcbo;
  parts.push(
    `<g class="searchable hit" id="${r.id}" data-kind="rcd_2p" data-search="abb ds201 rcbo" data-circuit="ckt-mains-24">`,
  );
  parts.push(`<rect class="mod" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fce4ec" rx="1"/>`);
  parts.push(`<rect x="${r.x + 6}" y="${r.y + 20}" width="10" height="28" fill="#c62828" rx="1"/>`);
  parts.push(`<rect x="${r.x + 20}" y="${r.y + 20}" width="10" height="28" fill="#1565c0" rx="1"/>`);
  parts.push(
    `<text class="label" x="${r.x + r.w / 2}" y="${r.y + 12}" text-anchor="middle">ABB DS201</text>`,
  );
  parts.push(
    `<text class="tiny" x="${r.x + r.w / 2}" y="${r.y + 58}" text-anchor="middle">B16 A30</text>`,
  );
  parts.push(
    `<text class="micro" x="${r.x + r.w / 2}" y="${r.y + r.h - 4}" text-anchor="middle">${r.w} × ${r.h} × ${r.d} mm</text>`,
  );
  parts.push(`</g>`);

  const inn = p.inlet;
  parts.push(
    `<g class="searchable hit" id="${inn.id}" data-kind="mains_inlet" data-search="mains L N PE">`,
  );
  parts.push(`<rect class="mod" x="${inn.x}" y="${inn.y}" width="${inn.w}" height="${inn.h}" fill="#ffebee" rx="1"/>`);
  parts.push(`<text class="label" x="${inn.x + inn.w / 2}" y="${inn.y + 12}" text-anchor="middle">230 V in</text>`);
  parts.push(screwTerminal(inn.x + 10, inn.y + 28, "L", "#8B4513"));
  parts.push(screwTerminal(inn.x + 27, inn.y + 28, "N", "#1E5AA8"));
  parts.push(screwTerminal(inn.x + 44, inn.y + 28, "PE", "url(#pe-stripe)"));
  parts.push(`</g>`);
  parts.push(`</g>`);
}

function drawWires(parts, p, layout) {
  parts.push(`<g id="wires">`);
  const ports = p.ports;
  const ductMidFieldUpper =
    p.zones.field.y + p.zones.field.heightMm + p.ductMm / 2;
  const ductMidUpperElec =
    p.zones.upper.y + p.zones.upper.heightMm + p.ductMm / 2;
  const ductMidElecBarrier =
    p.zones.electronics.y + p.zones.electronics.heightMm + p.ductMm / 2;

  let lane = 0;
  const lanePitch = 1.1;
  const traceById = new Map(
    layout.circuits.map((c) => [c.id, c.trace || c.label || c.id]),
  );

  function sideX(pt, towardX) {
    const gutter = 4 + (lane % 5) * 1.0;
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
    if (lo < p.zones.upper.y && hi >= p.zones.upper.y) {
      hy = ductMidFieldUpper + (lane % 14) * lanePitch - 7;
    } else if (lo < p.zones.electronics.y && hi >= p.zones.electronics.y) {
      hy = ductMidUpperElec + (lane % 14) * lanePitch - 7;
    } else if (hi >= p.zones.barrier.y) {
      hy = ductMidElecBarrier + (lane % 10) * lanePitch - 5;
    } else if (
      lo >= p.zones.electronics.y &&
      hi < p.zones.barrier.y
    ) {
      hy = (a.y + b.y) / 2 + (lane % 6) * lanePitch;
    } else if (lo >= p.zones.field.y && hi < p.zones.upper.y) {
      hy = (a.y + b.y) / 2 + (lane % 6) * lanePitch;
    } else {
      hy = ductMidUpperElec + (lane % 10) * lanePitch - 5;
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

  // Rack uplink into Flex Mini Port 1 (top entry)
  route("eth-uplink-entry", "unifi-P1", "ETH", "ckt-eth-uplink", "eth");

  // Ethernet patches Port 2+ → ESP RJ45
  for (const esp of p.esps) {
    const ethId = `ckt-eth-${esp.id}`;
    const ethTrace = `UniFi Flex Mini (Port ${esp.ethPort}) → Cat6 patch → ESP32-P4 #${esp.index} (${esp.id}) RJ45 Ethernet`;
    traceById.set(ethId, ethTrace);
    route(`unifi-P${esp.ethPort}`, `${esp.id}-rj45`, "ETH", ethId, "eth");
  }

  // Mains to PSUs
  route("mains-L", "rcbo-in-L", "L", "ckt-mains-24");
  route("mains-N", "rcbo-in-N", "N", "ckt-mains-24");
  route("rcbo-out-L", "ndr-L", "L", "ckt-mains-24");
  route("rcbo-out-N", "ndr-N", "N", "ckt-mains-24");
  route("mains-PE", "ndr-PE", "PE", "ckt-mains-24");
  route("rcbo-out-L", "hdr-L", "L", "ckt-mains-5");
  route("rcbo-out-N", "hdr-N", "N", "ckt-mains-5");

  // 24 V to each D4184
  for (const pwm of p.pwms) {
    route("ndr-+V", `${pwm.id}-24V+`, "V24", "ckt-24v-dist");
    route("ndr--V", `${pwm.id}-24V-`, "G24", "ckt-24v-dist");
  }
  // 24V+ to light WAGO
  for (const tb of p.tbs) {
    if ((tb.conductors || []).some((c) => c.label === "24V+" || c.label === "24V+_2")) {
      route("ndr-+V", `${tb.id}-24V+`, "V24", "ckt-24v-dist");
    }
  }

  // 5 V to ESPs
  for (const esp of p.esps) {
    route("hdr-+V", `${esp.id}-vsys`, "V5", "ckt-5v-dist");
    route("hdr--V", `${esp.id}-gnd`, "G5", "ckt-5v-dist");
  }

  // Signal circuits
  for (const c of layout.circuits) {
    if (!c.ports) continue;
    if (c.kind === "pwm_drive") {
      route(c.ports.esp, c.ports.ampIn, c.wireClass, c.id);
      // Shared GND from ESP to D4184
      if (c.ports.ampGnd) {
        route(`${c.esp32}-gnd`, c.ports.ampGnd, "G5", c.id);
      }
      if (c.ports.tb) route(c.ports.ampOut, c.ports.tb, c.outClass, c.id);
    } else if (c.directToEsp && c.ports.esp && c.ports.ceiling) {
      // UTP from ESP screw upward to ceiling exit
      route(c.ports.esp, c.ports.ceiling, c.wireClass === "SW" || c.wireClass === "CONTACT" || c.wireClass === "MMWAVE" ? c.wireClass : "UTP", c.id, "utp");
    }
  }

  parts.push(`</g>`);
}

function drawLegend(parts, layout, x, y0) {
  let y = y0;
  parts.push(`<g id="legend" transform="translate(${x},${y})">`);
  parts.push(`<text class="title" x="0" y="0" style="font-size:15px">Hardware (verified)</text>`);
  y = 18;
  const items = [
    ["Waveshare ESP32-P4-ETH", "78 × 21 mm · drawn 21 × 78 vertical"],
    ["Compact DIN P4 carrier", "42 × 92 × 18 mm · screw L/R"],
    ["Mean Well NDR-240-24", "63 × 125.2 × 113.5 mm"],
    ["Mean Well HDR-30-5", "35 × 90 × 54.5 mm"],
    ["D4184 / AOD4184 1-ch", "PCB 34 × 17 · holder 22 × 42 mm"],
    ["UniFi Flex Mini", "107.2 × 70.2 × 21.2 mm · 5 ports"],
    ["ABB DS201 B16 A30", "35 × 85 × 69 mm"],
    ["WAGO 2002-1201", "5.2 mm · lights only (top rail)"],
  ];
  for (const [a, b] of items) {
    parts.push(`<text class="legend" x="0" y="${y}">${esc(a)}</text>`);
    parts.push(`<text class="sub" x="0" y="${y + 11}" style="font-size:9px">${esc(b)}</text>`);
    y += 28;
  }
  y += 6;
  parts.push(`<text class="title" x="0" y="${y}" style="font-size:15px">Wire colours</text>`);
  y += 16;
  for (const [k, v] of Object.entries(WIRE_COLORS)) {
    parts.push(`<rect x="0" y="${y}" width="16" height="8" fill="${v.color}" rx="1"/>`);
    parts.push(`<text class="legend" x="22" y="${y + 8}">${esc(v.label)}</text>`);
    y += 14;
  }
  y += 10;
  parts.push(`<text class="title" x="0" y="${y}" style="font-size:15px">Panel 3 summary</text>`);
  y += 16;
  const s = layout.summary;
  for (const [k, v] of [
    ["Devices", s.fixtures],
    ["Lights / D4184", `${s.lights} / ${s.pwmAmps}`],
    ["ESP32-P4 boards", s.espCount],
    ["WAGO light cables", `${s.wagoLightCables} · ${s.wagoSlices} slices`],
    ["24 V load", `${layout.sizingWatts24V} W`],
    ["Enclosure", `${s.enclosure.widthMm} × ${s.enclosure.heightMm} × ${s.enclosure.depthMm} mm`],
    ["GPIO remaps", layout.checks.headerRemapCount],
  ]) {
    parts.push(
      `<text class="legend" x="0" y="${y}"><tspan font-weight="700">${esc(k)}</tspan> · ${esc(String(v))}</text>`,
    );
    y += 14;
  }
  parts.push(
    `<text class="sub" x="0" y="${y + 10}" style="font-size:9px">Hybrid terminations: CYKY→top WAGO · UTP→ESP screws · ETH→Flex Mini P1 · 230 V bottom.</text>`,
  );
  parts.push(`</g>`);
}

function drawRemapNotes(parts, layout, x, y) {
  parts.push(`<g id="gpio-remap-notes">`);
  parts.push(
    `<text class="zone" x="${x}" y="${y}">GPIO remap onto Waveshare ESP32-P4-ETH header (${layout.remapped.changes.length} adjustments)</text>`,
  );
  parts.push(
    `<text class="sub" x="${x}" y="${y + 14}">Home provisional map used GPIOs not present on the 2×20 Pico-compatible header (and onboard audio 9–13/53). Remapped to real header pins; overflow uses P3-ESP3/P3-ESP4.</text>`,
  );
  let yy = y + 30;
  for (const ch of layout.remapped.changes) {
    parts.push(
      `<text class="tiny" x="${x}" y="${yy}">${esc(ch.deviceId)} ${esc(ch.role)}: ${ch.from.esp} GPIO${ch.from.gpio} → ${ch.to.esp} GPIO${ch.to.gpio} · ${esc(ch.reason)}</text>`,
    );
    yy += 10;
  }
  parts.push(`</g>`);
}

function screwTerminal(x, y, label, fill) {
  return [
    `<g class="hit">`,
    `<circle class="screw" cx="${x}" cy="${y}" r="2.2" fill="${fill}"/>`,
    `<circle cx="${x}" cy="${y}" r="0.7" fill="#eceff1"/>`,
    `<text class="micro" x="${x}" y="${y + 6}" text-anchor="middle">${esc(label)}</text>`,
    `</g>`,
  ].join("");
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function dimH(x, y, w, label) {
  return `<g class="dims"><line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#2c3e50" stroke-width="0.8"/>
    <line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>
    <line x1="${x + w}" y1="${y - 4}" x2="${x + w}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>
    <text class="dim" x="${x + w / 2}" y="${y + 12}" text-anchor="middle">${esc(label)}</text></g>`;
}

function dimV(x, y, h, label) {
  return `<g class="dims"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" stroke="#2c3e50" stroke-width="0.8"/>
    <text class="dim" x="${x - 8}" y="${y + h / 2}" text-anchor="middle" transform="rotate(-90 ${x - 8} ${y + h / 2})">${esc(label)}</text></g>`;
}

function roundSvgNumbers(svg) {
  const decl = svg.match(/^<\?xml[^?]*\?>\s*/);
  const head = decl ? decl[0] : "";
  const body = decl ? svg.slice(head.length) : svg;
  const rounded = body.replace(/-?\d+\.\d+/g, (m) => {
    const x = Number(m);
    if (!Number.isFinite(x)) return m;
    const r = Math.round(x * 100) / 100;
    return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  });
  return head + rounded;
}
