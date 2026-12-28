/**
 * Zoomable DIN-rail panel schematic viewer (docs/panels.html).
 * Pinch / wheel zoom + pan, tabbed panels, search by CableNumber / blueprintsId.
 */
import {
  applyPan,
  applyPinch,
  beginPinch,
  centerBoxTransform,
  fitTransform,
  reanchorPan,
  screenToWorld,
  svgCssSize,
  zoomAt,
} from "./panels-transform.mjs?v=5543c07668";

const viewport = document.getElementById("viewport");
const canvas = document.getElementById("canvas");
const tabsEl = document.getElementById("tabs");
const metaEl = document.getElementById("meta");
const searchEl = document.getElementById("search");
const bannerEl = document.getElementById("banner");

/** @type {{ id: string, panel: number, name: string, room: string, svg: string, enclosureMm: object, summary: object, placementOpen?: boolean, provisionalSize?: boolean, sizeNote?: string, placement?: object }[]} */
let panels = [];
/** @type {string} */
let activeId = "";
/** @type {SVGElement | null} */
let svgEl = null;

let scale = 1;
let tx = 0;
let ty = 0;
let minScale = 0.05;
/** Near-infinite crisp vector zoom — enough to read a single 5.2 mm WAGO slice. */
let maxScale = 40;

function applyTransform() {
  canvas.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
}

/**
 * Force unitless width/height equal to the viewBox, so rendered CSS px match
 * getBBox() user units. mm/cm attrs otherwise make the SVG layout larger than
 * the coordinate space fit / jump / pinch use.
 */
function normalizeSvgCssSize(svg) {
  const vb = svg.viewBox?.baseVal;
  if (!vb || !(vb.width > 0) || !(vb.height > 0)) return { width: 0, height: 0 };
  // Drop unitful attrs (e.g. width="1502mm") that would desync CSS px from
  // viewBox / getBBox; keep 1 user unit = 1 CSS px for the transform stack.
  svg.setAttribute("width", String(vb.width));
  svg.setAttribute("height", String(vb.height));
  return { width: vb.width, height: vb.height };
}

function contentSize() {
  if (!svgEl) return { width: 1, height: 1 };
  const vb = svgEl.viewBox.baseVal;
  return svgCssSize({
    widthAttr: svgEl.getAttribute("width"),
    heightAttr: svgEl.getAttribute("height"),
    viewBoxWidth: vb.width,
    viewBoxHeight: vb.height,
  });
}

function fitSvg() {
  if (!svgEl) return;
  const rect = viewport.getBoundingClientRect();
  const content = contentSize();
  const next = fitTransform({
    viewportW: rect.width,
    viewportH: rect.height,
    contentW: content.width,
    contentH: content.height,
    pad: 24,
    minScale: 0.02,
  });
  scale = next.scale;
  tx = next.tx;
  ty = next.ty;
  applyTransform();
}

function jumpTo(zoneId) {
  if (!svgEl) return;
  if (zoneId === "fit") {
    fitSvg();
    return;
  }
  const map = {
    upper: "zone-upper",
    electronics: "zone-electronics",
    field: "zone-field",
    mains: "zone-mains",
    detail: "zone-electronics-detail",
  };
  const target = svgEl.getElementById(map[zoneId] || zoneId);
  if (!target || typeof target.getBBox !== "function") {
    fitSvg();
    return;
  }
  const box = target.getBBox();
  const rect = viewport.getBoundingClientRect();
  const next = centerBoxTransform({
    viewportW: rect.width,
    viewportH: rect.height,
    box,
    pad: 40,
    minScale,
    maxScale,
  });
  scale = next.scale;
  tx = next.tx;
  ty = next.ty;
  applyTransform();
}

function renderMeta(panel, traceHtml = "") {
  const e = panel.enclosureMm || {};
  const s = panel.summary || {};
  metaEl.innerHTML = `
    <h2>${escapeHtml(panel.name)}</h2>
    <dl>
      <dt>Room</dt><dd>${escapeHtml(panel.room || "—")}</dd>
      <dt>Enclosure</dt><dd>${e.width} × ${e.height} × ${e.depth} mm</dd>
      <dt>Lights</dt><dd>${s.lights ?? "—"}</dd>
      <dt>PWM channels</dt><dd>${s.pwmChannels ?? "—"}</dd>
      <dt>ESP32</dt><dd>${s.espCount ?? "—"}</dd>
      <dt>PWM amps</dt><dd>${s.pwmAmps ?? "—"}</dd>
      <dt>DIN modules</dt><dd>${s.dinModulesUsed ?? "—"} / ${s.dinModulesCapacity ?? "—"}</dd>
      <dt>Switches</dt><dd>${s.switches ?? "—"}</dd>
      <dt>Blinds</dt><dd>${s.blinds ?? "—"}</dd>
      <dt>Sensors</dt><dd>${s.sensors ?? "—"}</dd>
      ${panel.hardwareMode ? `<dt>Mode</dt><dd>real hardware · zoom to 40×</dd>` : ""}
    </dl>
    <div class="trace" id="trace">${traceHtml || "<p class=\"trace-hint\">Click a wire, pin, amp channel or WAGO terminal to trace the circuit.</p>"}</div>
    ${
      panel.placementOpen
        ? `<p class="note">open: 3D wall placement not modelled yet (CableRoutes.md).</p>`
        : `<p><a href="./viewer/?m=ground_floor&amp;panel-schematics=1&amp;panel=${escapeHtml(panel.id)}#${escapeHtml(panel.id)}">Open in 3D viewer</a></p>`
    }
    ${panel.provisionalSize ? `<p class="note">${escapeHtml(panel.sizeNote || "Enclosure size is provisional.")}</p>` : ""}
  `;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadPanel(id) {
  const panel = panels.find((p) => p.id === id);
  if (!panel) return;
  activeId = id;
  for (const btn of tabsEl.querySelectorAll("button")) {
    btn.setAttribute("aria-selected", btn.dataset.id === id ? "true" : "false");
  }
  renderMeta(panel);
  const url = `./${panel.svg}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}`);
  const text = await res.text();
  canvas.innerHTML = text;
  svgEl = canvas.querySelector("svg");
  if (svgEl) {
    normalizeSvgCssSize(svgEl);
    // Soft glow filter for search hits
    let defs = svgEl.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      svgEl.prepend(defs);
    }
    if (!svgEl.querySelector("#hit-glow")) {
      defs.insertAdjacentHTML(
        "beforeend",
        `<filter id="hit-glow"><feDropShadow dx="0" dy="0" stdDeviation="1.2" flood-color="#0f6e56"/></filter>`,
      );
    }
  }
  fitSvg();
  applySearch(searchEl.value || "");
  bindCircuitTrace(svgEl, panel);
  history.replaceState(null, "", `#${id}`);
}

/**
 * Click/tap any wire, pin, amp channel or WAGO terminal → highlight the net
 * and show a human-readable trace in the side panel.
 * @param {SVGElement | null} svg
 * @param {object} panel
 */
function bindCircuitTrace(svg, panel) {
  if (!svg) return;
  svg.addEventListener("click", (e) => {
    const hit = e.target.closest?.("[data-circuit]");
    if (!hit) return;
    const circuitId = hit.getAttribute("data-circuit");
    if (!circuitId) return;
    e.stopPropagation();
    highlightCircuit(svg, circuitId);
    const traceNode = svg.querySelector(`[data-circuit="${CSS.escape(circuitId)}"][data-trace]`);
    const label =
      hit.getAttribute("data-search") ||
      traceNode?.getAttribute("data-trace") ||
      circuitId;
    // Prefer a wire/path title or nearby text for the human sentence
    const human = findCircuitTraceText(svg, circuitId) || label;
    renderMeta(panel, `<h3>Circuit trace</h3><p>${escapeHtml(human)}</p><p class="trace-id">${escapeHtml(circuitId)}</p>`);
  });
}

function findCircuitTraceText(svg, circuitId) {
  const nodes = svg.querySelectorAll(`[data-circuit="${CSS.escape(circuitId)}"]`);
  let best = "";
  for (const n of nodes) {
    const trace = n.getAttribute("data-trace") || "";
    if (trace.length > best.length) best = trace;
    const search = n.getAttribute("data-search") || "";
    if (search.length > best.length) best = search;
    const t = n.querySelector?.("text.wago-label, text.callout");
    if (t?.textContent && t.textContent.length > best.length) best = t.textContent;
  }
  return best;
}

function highlightCircuit(svg, circuitId) {
  const nodes = svg.querySelectorAll(".searchable, [data-circuit], .wire, .hit, [data-search]");
  for (const n of nodes) {
    const cid = n.getAttribute("data-circuit") || "";
    const match = cid === circuitId || (circuitId && (n.getAttribute("data-search") || "").includes(circuitId));
    n.classList.toggle("is-hit", Boolean(match && circuitId));
    n.classList.toggle("is-dim", Boolean(circuitId) && !match);
  }
}

function applySearch(raw) {
  const q = String(raw || "").trim().toLowerCase();
  if (!svgEl) return;
  const nodes = svgEl.querySelectorAll(".searchable, [data-search], [data-id]");
  if (!q) {
    for (const n of nodes) {
      n.classList.remove("is-hit", "is-dim");
    }
    return;
  }
  let hits = 0;
  for (const n of nodes) {
    const hay = [
      n.getAttribute("data-search"),
      n.getAttribute("data-id"),
      n.getAttribute("id"),
      n.textContent,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const match = hay.includes(q);
    n.classList.toggle("is-hit", match);
    n.classList.toggle("is-dim", !match);
    if (match) hits += 1;
  }
  if (hits === 1) {
    const hit = svgEl.querySelector(".is-hit");
    if (hit && typeof hit.getBBox === "function") {
      try {
        const box = hit.getBBox();
        const rect = viewport.getBoundingClientRect();
        const next = centerBoxTransform({
          viewportW: rect.width,
          viewportH: rect.height,
          box,
          pad: 40,
          minScale,
          maxScale,
          preferScale: Math.max(scale, 1.2),
        });
        scale = next.scale;
        tx = next.tx;
        ty = next.ty;
        applyTransform();
      } catch {
        /* empty bbox */
      }
    }
  }
}

function buildTabs() {
  tabsEl.innerHTML = "";
  for (const p of panels) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.id = p.id;
    btn.setAttribute("role", "tab");
    btn.textContent = `Panel ${p.panel} · ${p.room?.split(" ")[0] || p.id}`;
    btn.addEventListener("click", () => loadPanel(p.id));
    tabsEl.appendChild(btn);
  }
}

// Pan / zoom — all pointer math is viewport-local CSS px.
/** @type {Map<number, { x: number, y: number }>} */
let pointers = new Map();
let panX = 0;
let panY = 0;
/** @type {{ startDist: number, startScale: number, startWorld: { x: number, y: number } } | null} */
let pinch = null;

function pointerPos(e) {
  const rect = viewport.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

viewport.addEventListener("pointerdown", (e) => {
  viewport.setPointerCapture(e.pointerId);
  const pos = pointerPos(e);
  pointers.set(e.pointerId, pos);
  viewport.classList.add("is-panning");
  if (pointers.size === 1) {
    const anchor = reanchorPan(pos, { tx, ty });
    panX = anchor.panX;
    panY = anchor.panY;
    pinch = null;
  } else if (pointers.size === 2) {
    const pts = [...pointers.values()];
    pinch = beginPinch(pts[0], pts[1], { tx, ty, scale });
  }
});

viewport.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, pointerPos(e));
  if (pointers.size === 1) {
    const pos = pointers.get(e.pointerId);
    const next = applyPan(pos, { panX, panY });
    tx = next.tx;
    ty = next.ty;
    applyTransform();
  } else if (pointers.size === 2 && pinch) {
    const pts = [...pointers.values()];
    const next = applyPinch(pinch, pts[0], pts[1], { minScale, maxScale });
    scale = next.scale;
    tx = next.tx;
    ty = next.ty;
    applyTransform();
  }
});

function endPointer(e) {
  pointers.delete(e.pointerId);
  if (!pointers.size) {
    viewport.classList.remove("is-panning");
    pinch = null;
    return;
  }
  // Dropping from 2 → 1: re-anchor so the remaining finger never teleports.
  if (pointers.size === 1) {
    const remaining = [...pointers.values()][0];
    const anchor = reanchorPan(remaining, { tx, ty });
    panX = anchor.panX;
    panY = anchor.panY;
    pinch = null;
  }
}
viewport.addEventListener("pointerup", endPointer);
viewport.addEventListener("pointercancel", endPointer);

viewport.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const pos = pointerPos(e);
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    const nextScale = Math.min(maxScale, Math.max(minScale, scale * factor));
    const next = zoomAt({ tx, ty, scale }, pos, nextScale);
    scale = next.scale;
    tx = next.tx;
    ty = next.ty;
    applyTransform();
  },
  { passive: false },
);

// iOS Safari page-zoom gestures must not fight the viewport pinch handler.
for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
  viewport.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}

document.getElementById("jumps").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-jump]");
  if (!btn) return;
  jumpTo(btn.dataset.jump);
});

searchEl.addEventListener("input", () => applySearch(searchEl.value));

window.addEventListener("resize", () => {
  // Keep centre roughly stable on rotate.
  applyTransform();
});

const manifestUrl = "./panels/manifest.json";
const manifest = await fetch(manifestUrl).then((r) => {
  if (!r.ok) throw new Error(`missing ${manifestUrl}`);
  return r.json();
});
panels = Array.isArray(manifest.panels) ? manifest.panels : [];
if (manifest.banner && bannerEl) bannerEl.textContent = manifest.banner;
buildTabs();

const hash = (location.hash || "").replace(/^#/, "");
const start =
  panels.find((p) => p.id === hash)?.id ||
  panels.find((p) => p.id === "panel-1")?.id ||
  panels[0]?.id;
if (!start) throw new Error("No panels in manifest");
await loadPanel(start);

window.__panelsApp = {
  panels: () => panels,
  activeId: () => activeId,
  scale: () => scale,
  transform: () => ({ scale, tx, ty }),
  search: (q) => {
    searchEl.value = q;
    applySearch(q);
    return svgEl?.querySelectorAll(".is-hit").length || 0;
  },
  jump: (z) => jumpTo(z),
  load: (id) => loadPanel(id),
};

// Re-export helpers for smoke / Playwright assertions.
window.__panelsTransform = {
  screenToWorld,
  beginPinch,
  applyPinch,
  reanchorPan,
  applyPan,
  fitTransform,
  centerBoxTransform,
  svgCssSize,
};
