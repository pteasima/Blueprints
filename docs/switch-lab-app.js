/**
 * Switch Lab playground UI — rocker, room preview, SVG diagram, settings.
 * Machine: ./switch-lab-machine.js
 */
import {
  DEFAULT_TIMING,
  createSwitchLabMachine,
} from "./switch-lab-machine.js?v=6cf0dec5b2";

const $ = (sel, root = document) => root.querySelector(sel);

const upHalf = $("#half-up");
const downHalf = $("#half-down");
const rocker = $("#rocker");
const holdRing = $("#hold-ring");
const roomEl = $("#room");
const windowStage = $("#window-stage");
const roomGlow = $("#room-glow");
const blindsEl = $("#blinds");
const windowBlindPct = $("#window-blind-pct");
const idleBar = $("#idle-bar");
const idleFill = $("#idle-fill");
const modePill = $("#mode-pill");
const roomPill = $("#room-pill");
const metaWarm = $("#meta-warm");
const metaCool = $("#meta-cool");
const metaBright = $("#meta-bright");
const metaBlind = $("#meta-blind");
const metaScene = $("#meta-scene");
const diagram = $("#diagram");
const logEl = $("#log");
const settings = $("#settings");
const hintEl = $(".hint");

/** @type {ReturnType<typeof createSwitchLabMachine>} */
let machine;
/** @type {ReturnType<typeof setTimeout> | null} */
let timerHandle = null;
/** @type {number | null} */
let raf = null;

const keysDown = new Set();

function scheduleFromMachine() {
  if (timerHandle != null) {
    clearTimeout(timerHandle);
    timerHandle = null;
  }
  const deadline = machine.nextDeadline();
  if (deadline == null) return;
  const delay = Math.max(0, deadline - performance.now());
  timerHandle = setTimeout(() => {
    timerHandle = null;
    machine.tick(performance.now());
    scheduleFromMachine();
    paint();
  }, delay);
}

function ensureRaf() {
  if (raf != null) return;
  const loop = () => {
    raf = null;
    const s = machine.snapshot();
    paintSnapshot(s);
    if (
      s.fading ||
      s.flash ||
      s.blindMotion !== "idle" ||
      s.brightMotion !== "idle" ||
      s.holdProgress != null ||
      (s.mode === "blinds" && s.blindsIdleRemainingMs != null) ||
      (s.mode === "brightness" && s.brightnessIdleRemainingMs != null)
    ) {
      raf = requestAnimationFrame(loop);
    }
  };
  raf = requestAnimationFrame(loop);
}

function paint() {
  paintSnapshot(machine.snapshot());
  ensureRaf();
}

function paintSnapshot(s) {
  const warmPct = Math.round(s.warm);
  const coolPct = Math.round(s.cool);
  roomGlow.style.setProperty("--warm-pct", String(warmPct));
  roomGlow.style.setProperty("--cool-pct", String(coolPct));
  // Relative flash drives channel levels; keep glow fully visible.
  roomGlow.style.opacity = "1";

  blindsEl.style.setProperty("--blind", String(s.blindPos / 100));

  const blindLabel = `${Math.round(s.blindPos)}%${
    s.blindMotion !== "idle" ? ` ${s.blindMotion}` : ""
  }`;
  metaWarm.textContent = `${warmPct}%`;
  metaCool.textContent = `${coolPct}%`;
  metaBright.textContent = `${Math.round(s.brightnessPct ?? s.brightness)}%`;
  metaBlind.textContent = blindLabel;
  if (windowBlindPct) windowBlindPct.textContent = blindLabel;
  metaScene.textContent =
    s.mode === "brightness"
      ? `DIM ${Math.round(s.brightnessPct)}%`
      : s.scene.toUpperCase();

  windowStage?.classList.toggle("blinds-focus", s.mode === "blinds");
  roomEl.classList.toggle("blinds-focus", s.mode === "blinds");
  roomEl.classList.toggle("brightness-focus", s.mode === "brightness");

  if (s.mode === "blinds") {
    modePill.textContent = "Blinds";
    modePill.className = "mode-pill blinds";
  } else if (s.mode === "brightness") {
    modePill.textContent = `Brightness ${Math.round(s.brightnessPct)}%`;
    modePill.className = "mode-pill brightness";
  } else {
    modePill.textContent = "Lights";
    modePill.className = "mode-pill";
  }
  roomPill.textContent =
    s.roomMode === "autonomous" ? "Autonomous" : "Manual override";
  roomPill.className =
    "mode-pill " + (s.roomMode === "autonomous" ? "autonomous" : "manual");

  const idleMs =
    s.mode === "blinds"
      ? s.blindsIdleRemainingMs
      : s.mode === "brightness"
        ? s.brightnessIdleRemainingMs
        : null;
  if (idleMs != null) {
    idleBar.classList.add("active");
    const pct = ((s.blindsIdleTotalMs - idleMs) / s.blindsIdleTotalMs) * 100;
    idleFill.style.setProperty("--idle", `${Math.min(100, Math.max(0, pct))}%`);
  } else {
    idleBar.classList.remove("active");
    idleFill.style.setProperty("--idle", "0%");
  }

  const hold = s.holdProgress;
  if (hold != null) {
    holdRing.classList.add("on");
    holdRing.style.setProperty("--hold", String(Math.round(hold * 100)));
  } else {
    holdRing.classList.remove("on");
    holdRing.style.setProperty("--hold", "0");
  }

  rocker.classList.toggle("tilt-up", s.heldSide === "up");
  rocker.classList.toggle("tilt-down", s.heldSide === "down");
  upHalf.classList.toggle("pressed", s.heldSide === "up");
  downHalf.classList.toggle("pressed", s.heldSide === "down");

  renderDiagram(s);
  renderLog(s.log);
}

function renderLog(rows) {
  const html = rows
    .slice(0, 40)
    .map((r) => {
      const detail =
        r.label ||
        r.reason ||
        (r.side ? r.side : "") ||
        (r.from && r.to ? `${r.from}→${r.to}` : "");
      return `<div class="row"><span class="t">${Math.round(r.t)}</span> <span class="k">${r.kind}</span> ${escapeHtml(String(detail))}</div>`;
    })
    .join("");
  logEl.innerHTML = html || '<div class="row">No events yet — press the switch.</div>';
}

function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Diagram layout constants */
const NODE_W = 100;
const NODE_H = 30;
const GAP_X = 22;
const PAD = 16;

function renderDiagram(s) {
  const g = s.graph;
  const ns = "http://www.w3.org/2000/svg";
  const el = (name, attrs = {}, text) => {
    const n = document.createElementNS(ns, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (text != null) n.textContent = text;
    return n;
  };

  const lightY = 36;
  const badgeY = 36 + 70;
  const blindY = badgeY + 70;
  const brightY = blindY + 70;
  const light = g.lightStates;
  const badges = g.lightBadges;
  const blinds = g.blindStates;
  const brightness = g.brightnessStates || [];

  const cols = Math.max(light.length, badges.length, blinds.length, brightness.length, 1);
  const width = PAD * 2 + cols * (NODE_W + GAP_X) - GAP_X;
  const height = brightY + NODE_H + PAD + 8;

  /** @type {Map<string, { x: number, y: number }>} */
  const pos = new Map();
  light.forEach((n, i) => pos.set(n.id, { x: PAD + i * (NODE_W + GAP_X), y: lightY }));
  badges.forEach((n, i) => pos.set(n.id, { x: PAD + i * (NODE_W + GAP_X), y: badgeY }));
  blinds.forEach((n, i) => pos.set(n.id, { x: PAD + i * (NODE_W + GAP_X), y: blindY }));
  brightness.forEach((n, i) => pos.set(n.id, { x: PAD + i * (NODE_W + GAP_X), y: brightY }));

  const currentIds = new Set();
  if (s.mode === "light") {
    currentIds.add(s.scene);
    if (s.roomMode === "manual" && s.scene === "off") currentIds.add("off_manual");
  } else if (s.mode === "blinds") {
    currentIds.add("blinds_idle");
    if (s.blindMotion === "auto_up") currentIds.add("auto_up");
    if (s.blindMotion === "auto_down") currentIds.add("auto_down");
    if (s.blindMotion === "jog_up") currentIds.add("jog_up");
    if (s.blindMotion === "jog_down") currentIds.add("jog_down");
  } else if (s.mode === "brightness") {
    currentIds.add("brightness");
    if (s.brightMotion === "ramp_up") currentIds.add("bright_up");
    if (s.brightMotion === "ramp_down") currentIds.add("bright_down");
  }
  if (s.badgePulse && performance.now() - s.badgePulse.at < 1200) {
    currentIds.add(s.badgePulse.id);
  }

  const activeEdge = s.lastTransition;
  const activeAge = activeEdge ? performance.now() - activeEdge.at : 99999;
  const edgeHot = activeEdge && activeAge < 1400;

  diagram.setAttribute("viewBox", `0 0 ${width} ${height}`);
  diagram.replaceChildren();

  diagram.append(el("defs", {}, null));
  const defs = diagram.querySelector("defs");
  const marker = el("marker", {
    id: "arrow",
    viewBox: "0 0 8 8",
    refX: 6,
    refY: 4,
    markerWidth: 6,
    markerHeight: 6,
    orient: "auto",
  });
  marker.append(el("path", { d: "M0,0 L8,4 L0,8 Z", fill: "#8a7a68" }));
  defs.append(marker);

  diagram.append(el("text", { x: PAD, y: 18, class: "bp-sw-lane" }, "LIGHTING"));
  diagram.append(el("text", { x: PAD, y: badgeY - 12, class: "bp-sw-lane" }, "RESET / OFF MANUAL / 3×"));
  diagram.append(el("text", { x: PAD, y: blindY - 12, class: "bp-sw-lane" }, "BLINDS MODE"));
  diagram.append(el("text", { x: PAD, y: brightY - 12, class: "bp-sw-lane" }, "BRIGHTNESS MODE"));

  const edgePairs = [
    ["off", "ambient"],
    ["ambient", "task"],
    ["task", "full"],
    ["full", "task"],
    ["task", "ambient"],
    ["off", "full"],
    ["ambient", "full"],
    ["off", "off_manual"],
    ["blinds_idle", "auto_up"],
    ["blinds_idle", "auto_down"],
    ["blinds_idle", "jog_up"],
    ["blinds_idle", "jog_down"],
    ["brightness", "bright_up"],
    ["brightness", "bright_down"],
  ];
  for (const [from, to] of edgePairs) {
    const a = pos.get(from);
    const b = pos.get(to);
    if (!a || !b) continue;
    const x1 = a.x + NODE_W / 2;
    const y1 = a.y + NODE_H / 2;
    const x2 = b.x + NODE_W / 2;
    const y2 = b.y + NODE_H / 2;
    const hot = edgeHot && activeEdge.from === from && activeEdge.to === to;
    const hot2 =
      edgeHot &&
      (activeEdge.to === to || activeEdge.to === from) &&
      (activeEdge.from === "*" ||
        activeEdge.from === from ||
        activeEdge.to === to);
    const cls =
      "bp-sw-edge" +
      (hot || (hot2 && (from === "blinds_idle" || from === "brightness"))
        ? " active"
        : "");
    const path = el("path", {
      class: cls,
      d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 - 12} ${x2} ${y2}`,
    });
    diagram.append(path);
  }

  if (edgeHot && activeEdge) {
    diagram.append(
      el(
        "text",
        { x: width - PAD, y: 18, class: "bp-sw-edge-label active", "text-anchor": "end" },
        `${activeEdge.trigger}: ${activeEdge.label}`,
      ),
    );
  }

  const drawNode = (n, isBadge = false) => {
    const p = pos.get(n.id);
    if (!p) return;
    const cur = currentIds.has(n.id);
    const pulse =
      isBadge && s.badgePulse?.id === n.id && performance.now() - s.badgePulse.at < 1200;
    const rect = el("rect", {
      x: p.x,
      y: p.y,
      width: NODE_W,
      height: NODE_H,
      rx: 8,
      class:
        "bp-sw-node" +
        (isBadge ? " badge" : "") +
        (cur ? " current" : "") +
        (pulse ? " pulse" : ""),
    });
    diagram.append(rect);
    diagram.append(
      el("text", { x: p.x + NODE_W / 2, y: p.y + NODE_H / 2 + 1, class: "bp-sw-label" }, n.label),
    );
  };

  light.forEach((n) => drawNode(n));
  badges.forEach((n) => drawNode(n, true));
  blinds.forEach((n) => drawNode(n));
  brightness.forEach((n) => drawNode(n));
}

function bindPointer(half, side) {
  let pointerId = null;

  const down = (ev) => {
    if (pointerId != null) return;
    if (ev.button != null && ev.button !== 0) return;
    pointerId = ev.pointerId;
    half.setPointerCapture?.(pointerId);
    ev.preventDefault();
    machine.press(side, performance.now());
    scheduleFromMachine();
    paint();
  };

  const up = (ev) => {
    if (pointerId == null || ev.pointerId !== pointerId) return;
    pointerId = null;
    try {
      half.releasePointerCapture?.(ev.pointerId);
    } catch {
      /* ignore */
    }
    ev.preventDefault();
    machine.release(side, performance.now());
    scheduleFromMachine();
    paint();
  };

  half.addEventListener("pointerdown", down);
  half.addEventListener("pointerup", up);
  half.addEventListener("pointercancel", up);
  half.addEventListener("lostpointercapture", (ev) => {
    if (pointerId == null || ev.pointerId !== pointerId) return;
    pointerId = null;
    machine.release(side, performance.now());
    scheduleFromMachine();
    paint();
  });
  half.addEventListener("contextmenu", (ev) => ev.preventDefault());
}

function bindKeyboard() {
  const map = {
    ArrowUp: "up",
    ArrowDown: "down",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
  };

  window.addEventListener("keydown", (ev) => {
    const side = map[ev.key];
    if (!side) return;
    if (ev.repeat || keysDown.has(side)) return;
    if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
    keysDown.add(side);
    ev.preventDefault();
    machine.press(side, performance.now());
    scheduleFromMachine();
    paint();
  });

  window.addEventListener("keyup", (ev) => {
    const side = map[ev.key];
    if (!side || !keysDown.has(side)) return;
    keysDown.delete(side);
    ev.preventDefault();
    machine.release(side, performance.now());
    scheduleFromMachine();
    paint();
  });

  window.addEventListener("blur", () => {
    for (const side of [...keysDown]) {
      keysDown.delete(side);
      machine.release(side, performance.now());
    }
    scheduleFromMachine();
    paint();
  });
}

function bindSettings() {
  const fields = [
    ["longPressMs", 200, 1200, 10],
    ["downUpComboMs", 150, 1000, 10],
    ["multiDownWindowMs", 150, 1000, 10],
    ["blindsInactivityMs", 2000, 20000, 100],
    ["fadeUpMs", 40, 600, 10],
    ["fadeDownMs", 200, 3000, 50],
  ];

  for (const [key, min, max, step] of fields) {
    const input = document.querySelector(`[data-timing="${key}"]`);
    const val = document.querySelector(`[data-timing-val="${key}"]`);
    if (!input) continue;
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(DEFAULT_TIMING[key]);
    const fmt = () => {
      const n = Number(input.value);
      if (key.endsWith("Ms") && n >= 1000 && key === "blindsInactivityMs") {
        val.textContent = `${(n / 1000).toFixed(1)} s`;
      } else {
        val.textContent = `${n} ms`;
      }
    };
    fmt();
    input.addEventListener("input", () => {
      fmt();
      const partial = {};
      partial[key] = Number(input.value);
      machine.setTiming(partial);
      scheduleFromMachine();
      paint();
    });
  }

  $("#btn-reset")?.addEventListener("click", () => {
    machine.resetDefaults();
    for (const [key] of fields) {
      const input = document.querySelector(`[data-timing="${key}"]`);
      if (input) {
        input.value = String(DEFAULT_TIMING[key]);
        input.dispatchEvent(new Event("input"));
      }
    }
    scheduleFromMachine();
    paint();
  });

  $("#btn-clear-log")?.addEventListener("click", () => {
    const timing = machine.getTiming();
    boot(timing);
  });
}

function boot(timing = {}) {
  machine = createSwitchLabMachine({
    now: () => performance.now(),
    timing,
    onChange: () => {
      /* paint driven explicitly + raf */
    },
  });
  scheduleFromMachine();
  paint();
}

boot();
bindPointer(upHalf, "up");
bindPointer(downHalf, "down");
bindKeyboard();
bindSettings();

if (hintEl) {
  hintEl.innerHTML =
    "Pointer or keys <b>↑/W</b> and <b>↓/S</b>. Hold for long-press. " +
    "Down→Up enters blinds. 2× Down enters brightness. " +
    "Mode flashes are single; Down-hold room reset is a double flash.";
}

// Expose for Playwright smoke
window.__switchLab = {
  snapshot: () => machine.snapshot(),
  press: (side) => {
    machine.press(side, performance.now());
    scheduleFromMachine();
    paint();
  },
  release: (side) => {
    machine.release(side, performance.now());
    scheduleFromMachine();
    paint();
  },
  machine: () => machine,
};

settings?.addEventListener("toggle", () => {
  /* no-op; keeps drawer native */
});
