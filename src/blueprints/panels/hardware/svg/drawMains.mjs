import { esc, screwTerminal, textOpen } from "./util.mjs";

export function drawMains(parts, p) {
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
      textOpen("micro", "#b45309", `x="${mod.x + mod.w / 2}" y="${mod.y + 54}" text-anchor="middle"`) + `pending bench test @ 3.3 V</text>`,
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