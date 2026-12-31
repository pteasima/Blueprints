import { WIRE_COLORS } from "../catalogue.mjs";
import { esc } from "./util.mjs";

export function drawLegend(parts, layout, x, y0) {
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

export function drawRemapNotes(parts, layout, x, y) {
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