import { esc, screwTerminal } from "./util.mjs";

export function drawUpper(parts, p, layout) {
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