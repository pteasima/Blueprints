import { esc } from "./util.mjs";

export function drawZones(parts, p) {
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
export function drawZoneLabels(parts, p) {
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