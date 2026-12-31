export function screwTerminal(x, y, label, fill) {
  return [
    `<g class="hit">`,
    `<circle class="screw" cx="${x}" cy="${y}" r="2.1" fill="${fill}"/>`,
    `<circle cx="${x}" cy="${y}" r="0.65" fill="#eceff1"/>`,
    `<text class="micro" x="${x}" y="${y + 5.5}" text-anchor="middle">${esc(label)}</text>`,
    `</g>`,
  ].join("");
}

export function esc(s) {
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

export function dimH(x, y, w, label) {
  return `<g class="dims"><line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#2c3e50" stroke-width="0.8"/>
    <line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>
    <line x1="${x + w}" y1="${y - 4}" x2="${x + w}" y2="${y + 4}" stroke="#2c3e50" stroke-width="0.8"/>
    <text class="dim" x="${x + w / 2}" y="${y + 11}" text-anchor="middle">${esc(label)}</text></g>`;
}

export function dimV(x, y, h, label) {
  return `<g class="dims"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" stroke="#2c3e50" stroke-width="0.8"/>
    <text class="dim" x="${x - 7}" y="${y + h / 2}" text-anchor="middle" transform="rotate(-90 ${x - 7} ${y + h / 2})">${esc(label)}</text></g>`;
}

export function roundSvgNumbers(svg) {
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