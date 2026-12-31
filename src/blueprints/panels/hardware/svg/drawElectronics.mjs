import { esc } from "./util.mjs";

export function drawElectronics(parts, p, layout) {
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