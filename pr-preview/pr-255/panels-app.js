/**
 * Zoomable DIN-rail panel schematic viewer (docs/panels.html).
 * Pinch / wheel zoom + pan, tabbed panels, search by CableNumber / blueprintsId.
 *
 * Zoom is applied via native SVG `viewBox` (not CSS `transform: scale()`), so
 * WebKit/Safari re-renders crisp vector paths and fonts at Retina DPR at any
 * zoom level (maxScale ≥ 60).
 */
import {
  applyPan,
  applyPinch,
  beginPinch,
  centerBoxTransform,
  fitTransform,
  formatViewBox,
  reanchorPan,
  screenToWorld,
  svgCssSize,
  transformToViewBox,
  zoomAt,
} from "./panels-transform.mjs?v=0ba1d957f6";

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
/** Intrinsic schematic size in user units (1 uu = 1 mm for panel SVGs). */
let contentW = 1;
let contentH = 1;

let scale = 1;
let tx = 0;
let ty = 0;
let minScale = 0.05;
/** Near-infinite crisp vector zoom — enough to fill the phone with one screw. */
let maxScale = 60;

/**
 * Apply pan/zoom by rewriting the SVG viewBox. Never uses CSS scale/will-change
 * (those rasterize once and blur on Safari).
 */
function applyTransform() {
  if (!svgEl) return;
  const rect = viewport.getBoundingClientRect();
  const vw = Math.max(rect.width, 1);
  const vh = Math.max(rect.height, 1);
  const vb = transformToViewBox({ tx, ty, scale }, vw, vh);
  svgEl.setAttribute("viewBox", formatViewBox(vb));
  svgEl.setAttribute("width", String(vw));
  svgEl.setAttribute("height", String(vh));
  svgEl.setAttribute("preserveAspectRatio", "none");
}

/**
 * Capture intrinsic content size from the authored viewBox, then let
 * applyTransform own width/height/viewBox for the viewport.
 */
function prepareSvgForViewBoxZoom(svg) {
  const vb = svg.viewBox?.baseVal;
  if (vb && vb.width > 0 && vb.height > 0) {
    contentW = vb.width;
    contentH = vb.height;
  } else {
    const size = svgCssSize({
      widthAttr: svg.getAttribute("width"),
      heightAttr: svg.getAttribute("height"),
      viewBoxWidth: Number(svg.getAttribute("width")) || 1,
      viewBoxHeight: Number(svg.getAttribute("height")) || 1,
    });
    contentW = size.width;
    contentH = size.height;
  }
  // Stash authored extent for fit / jump; live viewBox is rewritten on every frame.
  svg.dataset.contentW = String(contentW);
  svg.dataset.contentH = String(contentH);
  svg.style.display = "block";
  svg.style.maxWidth = "none";
  svg.style.background = "#fffdf8";
  return { width: contentW, height: contentH };
}

function contentSize() {
  return { width: contentW || 1, height: contentH || 1 };
}

function isPhoneLayout() {
  return window.matchMedia("(max-width: 959px)").matches;
}

/** Box of an SVG element in the root SVG user units (viewBox space). */
function svgBox(el) {
  if (!el || !svgEl) return null;
  try {
    const box = el.getBBox();
    const ctm = el.getCTM();
    const svgCtm = svgEl.getCTM();
    if (!ctm || !svgCtm) {
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    }
    const m = svgCtm.inverse().multiply(ctm);
    const pt = (x, y) => {
      const p = svgEl.createSVGPoint();
      p.x = x;
      p.y = y;
      return p.matrixTransform(m);
    };
    const corners = [
      pt(box.x, box.y),
      pt(box.x + box.width, box.y),
      pt(box.x, box.y + box.height),
      pt(box.x + box.width, box.y + box.height),
    ];
    const xs = corners.map((c) => c.x);
    const ys = corners.map((c) => c.y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
  } catch {
    return null;
  }
}

function setTransform(next) {
  scale = next.scale;
  tx = next.tx;
  ty = next.ty;
  applyTransform();
  updateZoomHint();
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
  setTransform(next);
}

/** Frame the cabinet (#enclosure), not the schedule list drawn under it. */
function fitCabinet() {
  if (!svgEl) return;
  const enc = svgEl.getElementById("enclosure");
  const box = svgBox(enc);
  if (!box || box.width < 1 || box.height < 1) {
    fitSvg();
    return;
  }
  const rect = viewport.getBoundingClientRect();
  const next = centerBoxTransform({
    viewportW: rect.width,
    viewportH: rect.height,
    box,
    pad: 16,
    minScale,
    maxScale,
  });
  setTransform(next);
}

function cabinetIsReadable() {
  if (!svgEl) return false;
  const enc = svgEl.getElementById("enclosure");
  const box = svgBox(enc);
  if (!box) return false;
  const rect = viewport.getBoundingClientRect();
  const fit = centerBoxTransform({
    viewportW: rect.width,
    viewportH: rect.height,
    box,
    pad: 16,
    minScale,
    maxScale,
  });
  return scale >= fit.scale * 0.92;
}

function updateZoomHint() {
  const hint = document.getElementById("zoom-hint");
  if (!hint) return;
  hint.hidden = !isPhoneLayout() || cabinetIsReadable();
}

function updateTabScrollCue() {
  const wrap = document.getElementById("tabs-wrap");
  if (!wrap || !tabsEl) return;
  const max = tabsEl.scrollWidth - tabsEl.clientWidth;
  wrap.classList.toggle("can-scroll-left", tabsEl.scrollLeft > 2);
  wrap.classList.toggle("can-scroll-right", max > 2 && tabsEl.scrollLeft < max - 2);
}

function jumpTo(zoneId) {
  if (!svgEl) return;
  if (zoneId === "fit") {
    fitSvg();
    return;
  }
  if (zoneId === "cabinet") {
    fitCabinet();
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
      ${panel.hardwareMode ? `<dt>Mode</dt><dd>real hardware · viewBox zoom to 60×</dd>` : ""}
    </dl>
    <div class="trace" id="trace">${traceHtml || `<p class="trace-hint">Click a wire, pin, amp channel${panel.hardwareMode ? "" : " or terminal"} to trace the circuit.</p>`}</div>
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
    prepareSvgForViewBoxZoom(svgEl);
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
  // Hide the WAGO-field jump on panels that have no field terminal zone
  // (Panel 3 uses PTFIX + direct ESP screws — no WAGO).
  const fieldBtn = document.querySelector('#jumps button[data-jump="field"]');
  if (fieldBtn) {
    const hasField =
      Boolean(svgEl?.querySelector("#zone-field")) &&
      panel?.checks?.noWago !== true &&
      panel?.hardwareMode !== true;
    fieldBtn.hidden = !hasField;
  }
  if (isPhoneLayout()) fitCabinet();
  else fitSvg();
  applySearch(searchEl.value || "");
  updateTabScrollCue();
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
  // Wires keep the searchable text on data-trace only (data-search omitted when
  // identical — see hardwareSvg.mjs drawWires) so include [data-trace] here.
  const nodes = svgEl.querySelectorAll(".searchable, [data-search], [data-trace], [data-id]");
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
      n.getAttribute("data-trace"),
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
  zoomToSearchHits(q);
}

/** Zoom to the matching device, ignoring the hidden search index and long wires. */
function zoomToSearchHits(q) {
  if (!svgEl || !q) return;
  const devices = [...svgEl.querySelectorAll(".searchable")].filter((n) => {
    const hay = [n.id, n.getAttribute("data-search"), n.getAttribute("data-id")]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
  let targets = devices;
  if (!targets.length) {
    targets = [...svgEl.querySelectorAll(".is-hit")].filter((n) => {
      if (n.closest("#search-index")) return false;
      if (n.classList.contains("wire")) return false;
      const box = svgBox(n);
      return box && box.width > 1 && box.height > 1;
    });
  }
  const boxes = targets.map(svgBox).filter((b) => b && b.width > 0 && b.height > 0);
  if (!boxes.length) return;
  const x1 = Math.min(...boxes.map((b) => b.x));
  const y1 = Math.min(...boxes.map((b) => b.y));
  const x2 = Math.max(...boxes.map((b) => b.x + b.width));
  const y2 = Math.max(...boxes.map((b) => b.y + b.height));
  const rect = viewport.getBoundingClientRect();
  const next = centerBoxTransform({
    viewportW: rect.width,
    viewportH: rect.height,
    box: { x: x1, y: y1, width: Math.max(x2 - x1, 8), height: Math.max(y2 - y1, 8) },
    pad: 36,
    minScale,
    maxScale,
  });
  // Keep a device readable instead of filling the viewport with one tiny part.
  if (next.scale > 4) {
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    next.scale = 4;
    next.tx = rect.width / 2 - cx * next.scale;
    next.ty = rect.height / 2 - cy * next.scale;
  }
  setTransform(next);
}

function buildTabs() {
  tabsEl.innerHTML = "";
  for (const p of panels) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.id = p.id;
    btn.setAttribute("role", "tab");
    btn.textContent = `Panel ${p.panel} · ${p.room?.split(" ")[0] || p.id}`;
    btn.addEventListener("click", () => {
      loadPanel(p.id);
      btn.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
    });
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
let lastTapAt = 0;
let lastTapPos = { x: 0, y: 0 };
let gestureMoved = false;
let gestureStart = { x: 0, y: 0 };
let gestureMulti = false;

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
    gestureMoved = false;
    gestureMulti = false;
    gestureStart = pos;
  } else {
    gestureMulti = true;
  }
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
  const movedPos = pointerPos(e);
  pointers.set(e.pointerId, movedPos);
  if (Math.hypot(movedPos.x - gestureStart.x, movedPos.y - gestureStart.y) > 8) gestureMoved = true;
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
  const pos = pointers.get(e.pointerId) || pointerPos(e);
  pointers.delete(e.pointerId);
  if (!pointers.size) {
    viewport.classList.remove("is-panning");
    pinch = null;
    // Double-tap zoom (touch / mouse) at the tap focal point.
    const now = performance.now();
    const dt = now - lastTapAt;
    const dist = Math.hypot(pos.x - lastTapPos.x, pos.y - lastTapPos.y);
    if (dt > 0 && dt < 320 && dist < 28) {
      const target = scale < maxScale * 0.5 ? Math.min(maxScale, scale * 2.5) : Math.max(minScale, scale / 2.5);
      const next = zoomAt({ tx, ty, scale }, pos, target);
      setTransform(next);
      lastTapAt = 0;
    } else {
      lastTapAt = now;
      lastTapPos = pos;
      // A tap on the overview zooms to the cabinet itself.
      const circuit = e.target?.closest?.("[data-circuit]");
      if (!gestureMoved && !gestureMulti && !circuit && !cabinetIsReadable()) {
        fitCabinet();
      }
    }
    return;
  }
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
  applyTransform();
  updateTabScrollCue();
  updateZoomHint();
});
tabsEl.addEventListener("scroll", updateTabScrollCue, { passive: true });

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
  viewBox: () => svgEl?.getAttribute("viewBox") || "",
  search: (q) => {
    searchEl.value = q;
    applySearch(q);
    return svgEl?.querySelectorAll(".is-hit").length || 0;
  },
  jump: (z) => jumpTo(z),
  load: (id) => loadPanel(id),
  cabinetReadable: () => cabinetIsReadable(),
};

window.__panelsTransform = {
  screenToWorld,
  beginPinch,
  applyPinch,
  reanchorPan,
  applyPan,
  fitTransform,
  centerBoxTransform,
  svgCssSize,
  transformToViewBox,
  formatViewBox,
};
