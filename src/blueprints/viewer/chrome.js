/**
 * Liquid-glass viewer chrome: detents, drag, light/dark scene sync.
 */

export const BG_LIGHT = 0xe8e8ed;
export const BG_DARK = 0x1c1c1e;

const CHROME_CSS = /* css */ `
:root {
  color-scheme: light dark;
  --safe-t: env(safe-area-inset-top, 0px);
  --safe-r: env(safe-area-inset-right, 0px);
  --safe-b: env(safe-area-inset-bottom, 0px);
  --safe-l: env(safe-area-inset-left, 0px);
  --bg: #e8e8ed;
  --fg: #1c1c1e;
  --fg-secondary: rgba(60, 60, 67, 0.78);
  --glass: rgba(255, 255, 255, 0.28);
  --glass-strong: rgba(255, 255, 255, 0.72);
  --glass-border: rgba(255, 255, 255, 0.55);
  --hairline: rgba(60, 60, 67, 0.16);
  --fill: rgba(120, 120, 128, 0.18);
  --fill-active: rgba(120, 120, 128, 0.32);
  --accent: #007aff;
  --accent-fg: #fff;
  --danger-fg: #ff3b30;
  --shadow: 0 10px 36px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.05);
  --radius: 20px;
  --radius-sm: 12px;
  --blur: 40px;
  --sheet-w: min(22rem, 42vw);
  --sheet-partial-h: 40vh;
  --sheet-full-h: calc(100dvh - var(--safe-t) - 3.5rem);
  --sheet-peek-h: 2.15rem;
  --chrome-pad: 12px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #1c1c1e;
    --fg: #f5f5f7;
    --fg-secondary: rgba(235, 235, 245, 0.68);
    --glass: rgba(28, 28, 30, 0.38);
    --glass-strong: rgba(58, 58, 60, 0.82);
    --glass-border: rgba(255, 255, 255, 0.14);
    --hairline: rgba(84, 84, 88, 0.55);
    --fill: rgba(120, 120, 128, 0.28);
    --fill-active: rgba(120, 120, 128, 0.42);
    --shadow: 0 12px 40px rgba(0, 0, 0, 0.4), 0 1px 2px rgba(0, 0, 0, 0.28);
  }
}

html, body {
  margin: 0;
  height: 100%;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  position: relative;
}

canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
}

.top-chrome {
  position: fixed;
  z-index: 4;
  top: calc(var(--safe-t) + var(--chrome-pad));
  left: calc(var(--safe-l) + var(--chrome-pad));
  right: calc(var(--safe-r) + var(--chrome-pad));
  display: flex;
  gap: 8px;
  align-items: flex-start;
  justify-content: space-between;
  pointer-events: none;
}

.top-chrome-start,
.top-chrome-end {
  display: flex;
  gap: 8px;
  align-items: center;
  pointer-events: none;
}

.top-chrome-start {
  flex: 1 1 auto;
  flex-wrap: wrap;
  min-width: 0;
}

.top-chrome-end { flex: 0 0 auto; }

.top-chrome-start > *,
.top-chrome-end > * { pointer-events: auto; }

.chrome-btn {
  appearance: none;
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0 0.95rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--fg);
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  cursor: pointer;
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.6);
  backdrop-filter: blur(var(--blur)) saturate(1.6);
  transition: background 0.15s ease, transform 0.12s ease;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.chrome-btn:active { transform: scale(0.96); }
.chrome-btn:disabled { opacity: 0.55; cursor: wait; }
.chrome-btn.is-active {
  background: var(--glass-strong);
  box-shadow: inset 0 0 0 1.5px var(--accent), var(--shadow);
  color: var(--accent);
}
.chrome-btn.is-live {
  min-width: 5.5rem;
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
  letter-spacing: -0.02em;
}
#ar:not([hidden]),
#measure:not([hidden]),
#walk:not([hidden]),
#labels:not([hidden]),
#drawing:not([hidden]) { min-width: auto; }

@media (max-width: 720px) {
  .chrome-btn {
    height: 2.25rem;
    padding: 0 0.65rem;
    font-size: 0.82rem;
  }
}

/* The back-to-hub link keeps a 44px tap target on phones. */
@media (max-width: 720px) {
  #home.chrome-btn {
    height: 2.75rem;
    min-width: 2.75rem;
  }
}

.measure-crosshair {
  position: fixed;
  z-index: 2;
  width: 0;
  height: 0;
  pointer-events: none;
  transform: translate(-50%, -50%);
}
.measure-crosshair-h,
.measure-crosshair-v {
  position: absolute;
  left: 50%;
  top: 50%;
  background: rgba(255, 214, 10, 0.95);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
}
.measure-crosshair-h {
  width: 28px;
  height: 2px;
  transform: translate(-50%, -50%);
}
.measure-crosshair-v {
  width: 2px;
  height: 28px;
  transform: translate(-50%, -50%);
}
.measure-crosshair-dot {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fff;
  border: 1.5px solid rgba(0, 0, 0, 0.45);
  transform: translate(-50%, -50%);
}
.measure-crosshair[data-snap="vertex"] .measure-crosshair-h,
.measure-crosshair[data-snap="vertex"] .measure-crosshair-v {
  background: rgba(255, 69, 58, 0.95);
}
.measure-crosshair[data-snap="edge"] .measure-crosshair-h,
.measure-crosshair[data-snap="edge"] .measure-crosshair-v,
.measure-crosshair[data-snap="perp"] .measure-crosshair-h,
.measure-crosshair[data-snap="perp"] .measure-crosshair-v {
  background: rgba(255, 214, 10, 0.95);
}
.measure-crosshair[data-snap="face"] .measure-crosshair-h,
.measure-crosshair[data-snap="face"] .measure-crosshair-v {
  background: rgba(100, 210, 255, 0.95);
}

/* After .chrome-btn so display:none wins on narrow viewports */
.sheet-toggle { display: none; }

@media (min-width: 768px) {
  .sheet-toggle { display: inline-flex; }
}

.sheet {
  position: fixed;
  z-index: 3;
  display: flex;
  flex-direction: column;
  color: var(--fg);
  background: var(--glass);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.7);
  backdrop-filter: blur(var(--blur)) saturate(1.7);
  transition: transform 0.34s cubic-bezier(0.32, 0.72, 0, 1),
    height 0.34s cubic-bezier(0.32, 0.72, 0, 1),
    max-height 0.34s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.24s ease;
  will-change: transform, height;
}

.sheet.is-dragging {
  transition: none;
}

.sheet-handle {
  appearance: none;
  flex: 0 0 auto;
  align-self: center;
  width: 100%;
  max-width: 100%;
  height: 1.35rem;
  margin: 0;
  padding: 0.4rem 0 0.15rem;
  border: 0;
  background: transparent;
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  outline: none;
}

.sheet-handle:active { cursor: grabbing; }

.sheet-handle::after {
  content: "";
  display: block;
  width: 2.35rem;
  height: 0.32rem;
  margin: 0 auto;
  border-radius: 999px;
  background: var(--fg-secondary);
  opacity: 0.55;
  transition: opacity 0.12s ease, background 0.12s ease;
}

.sheet-handle:active::after {
  opacity: 0.95;
  background: var(--fg);
}

.sheet-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
  padding: 0.15rem 1rem calc(1rem + var(--safe-b));
  overscroll-behavior: contain;
  /* Vertical pans scroll the sheet; children opt into horizontal (sliders). */
  touch-action: pan-y;
}

.sheet[data-detent="peek"]:not(.is-dragging) .sheet-scroll {
  pointer-events: none;
  opacity: 0;
}

.sheet.is-dragging .sheet-scroll {
  opacity: 1;
  pointer-events: none;
}

.sheet-section + .sheet-section {
  margin-top: 1.1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--hairline);
}

.sheet-title {
  margin: 0 0 0.55rem;
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--fg-secondary);
}

/* Narrow: bottom sheet — flush to bottom, only top corners rounded */
@media (max-width: 767px) {
  .sheet {
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--sheet-peek-h);
    max-height: var(--sheet-full-h);
    border-radius: var(--radius) var(--radius) 0 0;
    border-bottom: 0;
  }
  .sheet[data-detent="peek"] {
    height: calc(var(--sheet-peek-h) + var(--safe-b));
  }
  .sheet[data-detent="partial"] {
    height: calc(var(--sheet-partial-h) + var(--safe-b));
  }
  .sheet[data-detent="full"] {
    height: var(--sheet-full-h);
  }
}

/* Wide: classic right pane (no grabber) */
@media (min-width: 768px) {
  .sheet {
    top: 0;
    right: 0;
    bottom: 0;
    width: var(--sheet-w);
    border-radius: 0;
    border-right: 0;
    height: auto;
    padding-top: calc(var(--safe-t) + 4.25rem);
  }
  .sheet-handle { display: none; }
  .sheet-scroll {
    padding-top: 0.35rem;
    padding-right: calc(1rem + var(--safe-r));
    padding-bottom: calc(1rem + var(--safe-b));
  }
  .sheet[data-detent="closed"] {
    transform: translateX(100%);
    opacity: 1;
    pointer-events: none;
  }
  .sheet[data-detent="open"] {
    transform: translateX(0);
    opacity: 1;
  }
  .sheet.is-dragging {
    pointer-events: auto;
  }
}

.seg {
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-sm);
  background: var(--fill);
}

.seg + .seg {
  margin-top: 0.55rem;
}

.edges-block {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-top: 0.55rem;
}

.edges-label {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--fg-secondary);
}

.seg button {
  appearance: none;
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  padding: 0.55rem 0.35rem;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, box-shadow 0.15s ease;
}

.seg button.is-active,
.seg button:active {
  background: var(--glass-strong);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.scene-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 0.55rem;
}

.scene-list button {
  appearance: none;
  flex: 0 1 auto;
  max-width: 100%;
  margin: 0;
  padding: 0.5rem 0.7rem;
  border: 0;
  border-radius: 10px;
  background: var(--fill);
  color: var(--fg);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  cursor: pointer;
}

.scene-list button.is-active,
.scene-list button:active {
  background: var(--glass-strong);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.parts {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.part-group {
  display: flex;
  flex-direction: column;
}

.part-children {
  display: flex;
  flex-direction: column;
}

.part-children[hidden] {
  display: none;
}

.part-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.65rem;
  padding: 0.15rem 0.15rem 0.15rem calc(0.15rem + var(--part-depth, 0) * 0.95rem);
  font-size: 0.95rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  user-select: none;
  -webkit-user-select: none;
}

.part-group-row {
  cursor: pointer;
  border-radius: 0.45rem;
}

.part-group-row:active {
  background: var(--fill);
}

.part-disclosure {
  appearance: none;
  flex: 0 0 auto;
  width: 1.35rem;
  height: 1.35rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0.3rem;
  background: transparent;
  color: var(--fg-secondary);
  cursor: pointer;
  position: relative;
}

.part-disclosure::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.42rem;
  height: 0.42rem;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: translate(-60%, -60%) rotate(-45deg);
  transition: transform 0.2s cubic-bezier(0.32, 0.72, 0, 1);
}

.part-group.is-expanded > .part-group-row > .part-disclosure::before {
  transform: translate(-50%, -70%) rotate(45deg);
}

.part-row .part-name {
  flex: 0 0 var(--part-name-col, auto);
  width: var(--part-name-col, auto);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.part-group-row .part-name {
  font-weight: 600;
}

.part-disclosure-spacer {
  flex: 0 0 auto;
  width: 1.35rem;
  height: 1.35rem;
  pointer-events: none;
}

.part-opacity-wrap {
  flex: 1 1 0;
  min-width: 5rem;
  display: flex;
  align-items: center;
  /* Tall hit area; thumb stays visually moderate. */
  min-height: 2.85rem;
  margin: 0;
}

.part-opacity-wrap .coop-range.part-opacity {
  flex: 1 1 auto;
  width: 100%;
  height: 2.85rem;
}

.part-sync {
  appearance: none;
  flex: 0 0 auto;
  margin: 0 0 0 0.35rem;
  padding: 0.2rem 0.45rem;
  border: 0;
  border-radius: 0.35rem;
  background: var(--fill);
  color: var(--accent);
  font: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.2;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.part-sync:active {
  background: var(--fill-active);
}

.part-sync[hidden] {
  display: none !important;
}

/* Padlock (visibilityState.js locks; docs/viewer/VisibilityState.md).
   44 pt target. Open and faint when unlocked, closed and accent-filled
   when locked, closed and dimmed when a parent group holds the lock. */
.part-lock {
  appearance: none;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin: 0 -0.35rem 0 0;
  padding: 0;
  border: 0;
  border-radius: 0.6rem;
  background: transparent;
  color: var(--fg-secondary);
  opacity: 0.45;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
.part-lock:active { background: var(--fill); }
.part-lock.is-on {
  color: var(--accent);
  opacity: 1;
}
.part-lock.is-inherited {
  color: var(--accent);
  opacity: 0.4;
  cursor: default;
}
/* The wrap still swallows taps (so a locked group row does not fold);
   only the slider inside ignores them. */
.part-row.is-locked .part-opacity-wrap {
  opacity: 0.4;
}
.part-row.is-locked .part-opacity-wrap > * {
  pointer-events: none;
}
.part-row.is-locked .part-sync { display: none !important; }

.parts-footer {
  display: flex;
  justify-content: flex-end;
  padding: 0.5rem 0 0.15rem;
}
.parts-reset {
  appearance: none;
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 0;
  border-radius: 0.6rem;
  background: var(--fill);
  color: var(--accent);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.parts-reset:active { background: var(--fill-active); }

.cuts {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.cut-row {
  display: flex;
  gap: 0.55rem;
  align-items: center;
  min-height: 2rem;
}

.cut-label {
  flex: 0 0 auto;
  min-width: 5.5rem;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  color: var(--fg-secondary);
}

/* Cooperative horizontal slider: UA scrolls vertically (touch-action: pan-y);
   JS only scrubs on horizontal drag (no tap-to-seek). Replaces native range,
   which steals the whole touch on many mobile browsers (esp. iOS). */
.coop-range {
  flex: 1;
  min-width: 0;
  height: 1.75rem;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  touch-action: pan-y;
  cursor: pointer;
  outline: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.coop-range:focus-visible .coop-range-thumb {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 45%, transparent);
}

.coop-range-track {
  position: relative;
  width: 100%;
  height: 0.28rem;
  border-radius: 999px;
  background: var(--fill-active);
}

.coop-range-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 0%;
  border-radius: inherit;
  background: var(--accent);
  pointer-events: none;
}

.coop-range-thumb {
  position: absolute;
  top: 50%;
  left: 0%;
  width: 1.35rem;
  height: 1.35rem;
  margin-top: -0.675rem;
  margin-left: -0.675rem;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(0, 0, 0, 0.06);
  pointer-events: none;
}

.fov {
  margin-top: 0.65rem;
}

.fov-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 2rem;
}

.fov-label,
.fov-value {
  flex: 0 0 auto;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  color: var(--fg-secondary);
}

.fov-value {
  min-width: 2.6rem;
  text-align: right;
  color: var(--fg);
}

.fov-range .fov-detent {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 0.55rem;
  margin-top: -0.275rem;
  margin-left: -1px;
  border-radius: 1px;
  background: var(--fg-secondary);
  opacity: 0.55;
  pointer-events: none;
}

.cut-remove {
  appearance: none;
  flex: 0 0 auto;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--fill);
  color: var(--danger-fg);
  font: inherit;
  font-size: 1.15rem;
  line-height: 1;
  cursor: pointer;
}

.cut-remove:active {
  background: var(--fill-active);
}

#err {
  display: none;
  position: fixed;
  z-index: 5;
  top: calc(var(--safe-t) + 4.25rem);
  left: calc(var(--safe-l) + 12px);
  right: calc(var(--safe-r) + 12px);
  max-width: 28rem;
  margin: 0;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(255, 59, 48, 0.35);
  background: rgba(255, 59, 48, 0.16);
  color: var(--fg);
  font: inherit;
  font-size: 0.9rem;
  white-space: pre-wrap;
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
}

@media (min-width: 768px) {
  #err { right: auto; }
}

.ifc-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin: 1.1rem 0 0.2rem;
  padding: 0.75rem 0.9rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--fg);
  font: inherit;
  font-size: 1rem;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-entry:active { background: var(--fill-active); }
.ifc-entry-chevron {
  color: var(--fg-secondary);
  font-size: 1.25rem;
  line-height: 1;
}
.ifc-head {
  position: sticky;
  top: 0;
  z-index: 2;
  margin: 0 -1rem;
  padding: 0 0.85rem 0.2rem;
  background: var(--bg);
}
.ifc-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.ifc-back, .ifc-show-all, .ifc-crumb, .ifc-action, .ifc-menu-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--accent, #0a84ff);
  font: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-back {
  min-height: 2.75rem;
  padding: 0.2rem 0.35rem;
  font-size: 1.05rem;
  font-weight: 560;
}
.ifc-show-all {
  min-height: 2.75rem;
  padding: 0.2rem 0.45rem;
  font-size: 0.95rem;
}
.ifc-crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem 0.2rem;
  color: var(--fg-secondary);
  font-size: 0.78rem;
}
.ifc-crumb {
  max-width: 9rem;
  padding: 0.15rem 0.2rem;
  overflow: hidden;
  color: var(--fg-secondary);
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ifc-crumb-sep { opacity: 0.6; }
.ifc-list { position: relative; }
.ifc-list-window { position: absolute; left: 0; right: 0; top: 0; }
.ifc-row {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  box-sizing: border-box;
  border-bottom: 1px solid var(--hairline);
  touch-action: manipulation;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;
}
.ifc-row.is-target { background: rgba(10, 132, 255, 0.28); }
.ifc-row-lock {
  appearance: none;
  flex: 0 0 auto;
  margin-left: auto;
  min-width: 2.75rem;
  height: 100%;
  min-height: 2.75rem;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 0.95rem;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-row-lock.is-inherited { opacity: 0.4; cursor: default; }
.ifc-row.is-hidden .ifc-row-name {
  opacity: 0.4;
  text-decoration: line-through;
}
.ifc-disclosure, .ifc-disclosure-spacer {
  flex: 0 0 1.7rem;
  width: 1.7rem;
  height: 1.7rem;
}
.ifc-disclosure {
  appearance: none;
  border: 0;
  border-radius: 0.4rem;
  background: transparent;
  color: var(--fg-secondary);
  font: inherit;
  font-size: 0.95rem;
  cursor: pointer;
}
.ifc-row-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 0.05rem;
}
.ifc-row-name {
  overflow: hidden;
  font-size: 0.98rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ifc-row-meta {
  overflow: hidden;
  color: var(--fg-secondary);
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ifc-menu {
  position: fixed;
  z-index: 6;
  box-sizing: border-box;
  max-width: min(20rem, calc(100vw - 1rem));
  max-height: min(70vh, 28rem);
  overflow: auto;
  padding: 0.75rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  background: var(--glass);
  color: var(--fg);
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.7);
  backdrop-filter: blur(var(--blur)) saturate(1.7);
  -webkit-overflow-scrolling: touch;
}
.ifc-menu[hidden] { display: none; }
/* .seg { display: flex } and .ifc-crumbs { display: flex } beat the HTML
   hidden attribute on their own; force the picker and path bar off when
   JS sets hidden (info screens, and the Groups tab has no path bar). */
.seg[hidden],
.ifc-tabs[hidden],
.ifc-crumbs[hidden] { display: none; }
.ifc-info-swap {
  appearance: none;
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.ifc-name {
  margin-top: 0.05rem;
  font-size: 1.05rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.ifc-kicker {
  color: var(--fg-secondary);
  font-size: 0.68rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.ifc-gid, .ifc-value, .ifc-note {
  margin-top: 0.12rem;
  font-size: 0.92rem;
  overflow-wrap: anywhere;
}
.ifc-gid { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; }
.ifc-note { white-space: pre-wrap; }
.ifc-line { margin-top: 0.55rem; }
.ifc-actions, .ifc-menu { display: flex; flex-direction: column; gap: 0.35rem; }
.ifc-info .ifc-actions { margin-top: 0.75rem; }
.ifc-action, .ifc-menu-btn {
  min-height: 2.75rem;
  padding: 0.45rem 0.7rem;
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--fg);
  font-size: 1rem;
  text-align: center;
}
.ifc-action:active, .ifc-menu-btn:active { background: var(--fill-active); }
.bp-switch-host, .bp-switch-panel { margin-top: 0.65rem; }
.bp-switch-diagram {
  display: block;
  width: 100%;
  height: auto;
  margin: 0.35rem 0 0.5rem;
  overflow: visible;
}
.bp-sw-lane { fill: var(--fg-secondary); font-size: 10px; }
.bp-sw-node rect { fill: var(--fill); stroke: var(--fg-secondary); stroke-width: 1; }
.bp-sw-node.is-current rect { fill: var(--fill-active); stroke: var(--fg); stroke-width: 1.5; }
.bp-sw-node-label { fill: var(--fg); font-size: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.bp-sw-edge { stroke: var(--fg-secondary); stroke-width: 1; opacity: 0.55; }
.bp-sw-edge.is-active { stroke: var(--fg); stroke-width: 1.75; opacity: 1; }
.bp-sw-edge-label { fill: var(--fg-secondary); font-size: 7px; }
.bp-sw-edge-label.is-active { fill: var(--fg); }
.bp-sw-hold { fill: #3b82f6; }
.bp-sw-idle { fill: #f59e0b; }
.ifc-menu { z-index: 8; padding: 0.45rem; touch-action: manipulation; }
.ifc-tabs {
  margin: 0.15rem 0 0.35rem;
}
.ifc-panes {
  position: relative;
  overflow: hidden;
}
.ifc-panes-track {
  display: flex;
  width: 200%;
  will-change: transform;
  transition: transform 0.32s ease;
}
.ifc-panes-track.is-groups {
  transform: translateX(-50%);
}
.ifc-panes-track.is-instant {
  transition: none;
}
.ifc-pane {
  box-sizing: border-box;
  flex: 0 0 50%;
  width: 50%;
  min-width: 0;
}
@media (prefers-reduced-motion: reduce) {
  .ifc-panes-track { transition: none; }
}
.ifc-info {
  padding: 0.2rem 0 1.25rem;
}
.ifc-info-title {
  margin: 0.15rem 0 0.7rem;
}
.ifc-info-section {
  margin-top: 0.85rem;
}
.ifc-info-link {
  appearance: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  width: 100%;
  min-height: 2.75rem;
  margin-top: 0.3rem;
  padding: 0.4rem 0.7rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--fg);
  font: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-info-link:active { background: var(--fill-active); }
`;

let stylesInjected = false;

export function injectChromeStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement("style");
  style.id = "bp-viewer-chrome";
  style.textContent = CHROME_CSS;
  document.head.appendChild(style);
}

let safeProbe = null;
let insetCache = null;
let insetCacheTime = -Infinity;

/**
 * Pixels covered by the floating toolbar, the controls sheet and the device's
 * safe areas. Used to fit the camera and to place live-view labels.
 * @returns {{ top: number, right: number, bottom: number, left: number }}
 */
export function readViewerInsets(cached = false) {
  const now = performance.now();
  if (cached && insetCache && now - insetCacheTime < 200) return insetCache;
  const out = { top: 0, right: 0, bottom: 0, left: 0 };
  if (typeof document === "undefined" || !document.body) return out;
  if (!safeProbe) {
    safeProbe = document.createElement("div");
    safeProbe.setAttribute("aria-hidden", "true");
    safeProbe.style.cssText =
      "position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;width:0;height:0;box-sizing:content-box;" +
      "padding:var(--safe-t,0px) var(--safe-r,0px) var(--safe-b,0px) var(--safe-l,0px);";
    document.body.append(safeProbe);
  }
  const cs = getComputedStyle(safeProbe);
  const W = window.innerWidth;
  const H = window.innerHeight;
  out.top = parseFloat(cs.paddingTop) || 0;
  out.right = parseFloat(cs.paddingRight) || 0;
  out.bottom = parseFloat(cs.paddingBottom) || 0;
  out.left = parseFloat(cs.paddingLeft) || 0;
  const bar = document.getElementById("top-chrome");
  if (bar) {
    for (const el of bar.querySelectorAll("a, button")) {
      if (el.hidden || el.closest("[hidden]")) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.top = Math.max(out.top, r.bottom);
    }
  }
  const sheet = document.getElementById("sheet");
  if (sheet) {
    const r = sheet.getBoundingClientRect();
    const detent = sheet.dataset.detent;
    if (W >= 768) {
      if (detent === "open") out.right = Math.max(out.right, sheet.offsetWidth || 0);
    } else if (detent === "partial") {
      const h = parseFloat(getComputedStyle(sheet).getPropertyValue("--sheet-partial-h"));
      const safeBottom = parseFloat(cs.paddingBottom) || 0;
      out.bottom = Math.max(out.bottom, Number.isFinite(h) ? h + safeBottom : H - r.top);
    } else if (detent === "peek") {
      const handle = sheet.querySelector(".sheet-handle");
      const safeBottom = parseFloat(cs.paddingBottom) || 0;
      // The peek detent also shows part of the sheet below its handle.
      const peek = parseFloat(getComputedStyle(sheet).getPropertyValue("--sheet-peek-h"));
      const peekPx = /rem/.test(getComputedStyle(sheet).getPropertyValue("--sheet-peek-h"))
        ? peek * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
        : peek;
      out.bottom = Math.max(out.bottom, (Number.isFinite(peekPx) ? peekPx : handle?.offsetHeight || 0) + safeBottom);
    }
  }
  insetCache = out;
  insetCacheTime = now;
  return out;
}

/**
 * @param {(isDark: boolean) => void} onTheme
 */
export function initSheetChrome(onTheme) {
  injectChromeStyles();

  const sheet = document.getElementById("sheet");
  const handle = document.getElementById("sheet-handle");
  const scroll = document.getElementById("sheet-scroll");
  const wideMq = window.matchMedia("(min-width: 768px)");
  const darkMq = window.matchMedia("(prefers-color-scheme: dark)");

  /** @type {((detent: string) => void)[]} */
  const listeners = [];
  /** @type {string} */
  let detent = "peek";

  function isWide() {
    return wideMq.matches;
  }

  function getDetent() {
    return detent;
  }

  function notify() {
    for (const cb of listeners) cb(detent);
  }

  /**
   * @param {(detent: string) => void} cb
   */
  function onDetentChange(cb) {
    listeners.push(cb);
    cb(detent);
  }

  function measurePartialHeight() {
    if (!sheet || !scroll) return;
    const inspector = document.getElementById("sheet-inspector");
    const mainPage = document.getElementById("sheet-main");
    if (inspector && !inspector.hidden && mainPage?.hidden) {
      const prev = parseFloat(sheet.style.getPropertyValue("--sheet-partial-h"));
      if (Number.isFinite(prev) && prev > 0) return prev;
    }
    const view = document.getElementById("section-view");
    const cutsSec = document.getElementById("section-cuts");
    const handleH = handle?.offsetHeight || 22;
    const padBottom = 16;
    let content = 0;
    if (view) content += view.offsetHeight;
    if (cutsSec) {
      // Prefer fitting title + first cut row exactly.
      const title = cutsSec.querySelector(".sheet-title");
      const firstRow = cutsSec.querySelector(".cut-row");
      const sep = 16 + 16; // margin-top + padding-top of section
      content += sep;
      if (title) content += title.offsetHeight + 8;
      if (firstRow) content += firstRow.offsetHeight;
      else content += cutsSec.offsetHeight;
    }
    const raw = handleH + content + padBottom;
    const vh = window.innerHeight || 640;
    const minH = Math.round(vh * 0.28);
    const maxH = Math.round(vh * 0.45);
    const clamped = Math.max(minH, Math.min(maxH, Math.round(raw)));
    sheet.style.setProperty("--sheet-partial-h", `${clamped}px`);
    return clamped;
  }

  function refreshPartialHeight() {
    measurePartialHeight();
    if (!isWide() && detent === "partial") notify();
  }

  /** @param {"t" | "r" | "b" | "l"} side */
  function readSafeInset(side) {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue(`--safe-${side}`)
      .trim();
    const px = parseFloat(raw);
    return Number.isFinite(px) ? px : 0;
  }

  /**
   * Insets used for camera framing. Only partial (phone) / open (wide).
   * Uses target detent sizes — never live drag geometry — so framing does
   * not depend on where the finger released.
   * @returns {{ top: number, right: number, bottom: number, left: number }}
   */
  function getSafeInsets() {
    const zero = { top: 0, right: 0, bottom: 0, left: 0 };
    if (!sheet) return zero;
    if (isWide()) {
      if (detent !== "open") return zero;
      const w = sheet.offsetWidth || 0;
      return {
        top: 0,
        right: Math.max(0, Math.round(w)),
        bottom: 0,
        left: 0,
      };
    }
    if (detent !== "partial") return zero;
    // Match CSS: height: calc(var(--sheet-partial-h) + var(--safe-b))
    const bottom = Math.round(partialH() + readSafeInset("b"));
    return {
      top: 0,
      right: 0,
      bottom: Math.max(0, Math.min(window.innerHeight - 80, bottom)),
      left: 0,
    };
  }

  /**
   * @param {string} next
   * @param {{ silent?: boolean }} [opts]
   */
  function setDetent(next, opts = {}) {
    if (!sheet) return;
    const allowed = isWide()
      ? ["closed", "open"]
      : ["peek", "partial", "full"];
    if (!allowed.includes(next)) {
      next = isWide() ? "open" : "peek";
    }
    detent = next;
    sheet.dataset.detent = next;
    sheet.classList.toggle("sheet-open", next !== "peek" && next !== "closed");
    document.body.classList.toggle(
      "sheet-open",
      next !== "peek" && next !== "closed",
    );
    syncToggle();
    if (!opts.silent) notify();
  }

  function applyDefaultForViewport() {
    if (isWide()) setDetent("open");
    else setDetent("peek");
    measurePartialHeight();
  }

  // --- Toggle (wide only) ---
  const topChrome = document.getElementById("top-chrome");
  let toggle = document.getElementById("sheet-toggle");
  if (!toggle && topChrome) {
    let end = topChrome.querySelector(".top-chrome-end");
    if (!end) {
      end = document.createElement("div");
      end.className = "top-chrome-end";
      topChrome.append(end);
    }
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "sheet-toggle";
    toggle.className = "chrome-btn sheet-toggle";
    end.append(toggle);
  }

  function syncToggle() {
    if (!toggle) return;
    const open = detent === "open";
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute(
      "aria-label",
      open ? "Hide controls" : "Show controls",
    );
    toggle.title = open ? "Hide controls" : "Show controls";
    toggle.textContent = open ? "›" : "‹";
  }

  toggle?.addEventListener("click", () => {
    if (!isWide()) return;
    setDetent(detent === "open" ? "closed" : "open");
  });

  // --- Drag ---
  // Narrow: vertical height via grabber.
  // Wide: edge swipe to open; horizontal dismiss swipe on pane body
  // (not sliders / buttons / other controls); toggle button as above.
  let dragging = false;
  /** @type {"narrow" | "wide-open" | "wide-close" | null} */
  let dragKind = null;
  /** pending until direction resolves (wide-close only) */
  let pendingWideClose = false;
  let didDrag = false;
  let startY = 0;
  let startX = 0;
  let startH = 0;
  let startTX = 0;
  let startDetent = "peek";
  let lastY = 0;
  let lastX = 0;
  let lastT = 0;
  let velY = 0;
  let velX = 0;
  let activePointerId = null;
  const TAP_SLOP_PX = 12;
  const EDGE_OPEN_PX = 28;
  const WIDE_INTERACTIVE =
    'input, button, a, textarea, select, label, .seg, [role="slider"], [data-no-sheet-drag]';

  function peekH() {
    return Math.max(handle?.offsetHeight || 34, 34) + 8;
  }
  function partialH() {
    return measurePartialHeight() || window.innerHeight * 0.38;
  }
  function fullH() {
    const vh = window.innerHeight || 640;
    return Math.min(vh * 0.92, vh - 72);
  }

  function wideSheetWidth() {
    return sheet?.offsetWidth || 0;
  }

  /**
   * @param {EventTarget | null} target
   */
  function isWideInteractiveTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest(WIDE_INTERACTIVE));
  }

  function cycleDetent() {
    if (isWide()) {
      setDetent(detent === "open" ? "closed" : "open");
      return;
    }
    // closed (peek) → small (partial) → full → closed
    if (detent === "peek") setDetent("partial");
    else if (detent === "partial") setDetent("full");
    else setDetent("peek");
  }

  function clearInlineWide() {
    if (!sheet) return;
    sheet.style.transform = "";
    sheet.style.opacity = "";
    sheet.style.pointerEvents = "";
  }

  function beginWideDrag(ev, kind, tx) {
    if (!sheet) return;
    dragging = true;
    pendingWideClose = false;
    dragKind = kind;
    didDrag = false;
    startDetent = detent;
    startY = ev.clientY;
    startX = ev.clientX;
    lastY = startY;
    lastX = startX;
    lastT = performance.now();
    velY = 0;
    velX = 0;
    startTX = tx;
    activePointerId = ev.pointerId;
    sheet.classList.add("is-dragging");
    sheet.style.transform = `translateX(${startTX}px)`;
    sheet.style.pointerEvents = "auto";
    try {
      sheet.setPointerCapture(ev.pointerId);
    } catch (_) {
      /* ignore */
    }
  }

  function onNarrowPointerDown(ev) {
    if (!sheet || !handle) return;
    if (
      ev.target !== handle &&
      !handle.contains(/** @type {Node} */ (ev.target))
    ) {
      if (ev.target !== sheet) return;
    }
    dragging = true;
    pendingWideClose = false;
    dragKind = "narrow";
    didDrag = false;
    startDetent = detent;
    sheet.classList.add("is-dragging");
    startY = ev.clientY;
    startX = ev.clientX;
    lastY = startY;
    lastX = startX;
    lastT = performance.now();
    velY = 0;
    velX = 0;
    startH = sheet.getBoundingClientRect().height;
    activePointerId = ev.pointerId;
    try {
      handle.setPointerCapture(ev.pointerId);
    } catch (_) {
      /* ignore */
    }
    ev.preventDefault();
  }

  function onWidePointerDown(ev) {
    if (!sheet) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    // Don't steal events from the toggle / other chrome buttons.
    if (ev.target instanceof Element && ev.target.closest(".chrome-btn")) {
      return;
    }

    const w = wideSheetWidth();
    if (detent === "closed") {
      const edgeLeft = window.innerWidth - EDGE_OPEN_PX - readSafeInset("r");
      if (ev.clientX < edgeLeft) return;
      beginWideDrag(ev, "wide-open", w);
      ev.preventDefault();
      return;
    }

    // Open: dismiss swipe must start on the pane, not on controls.
    if (!sheet.contains(/** @type {Node} */ (ev.target))) return;
    if (isWideInteractiveTarget(ev.target)) return;

    dragging = true;
    pendingWideClose = true;
    dragKind = "wide-close";
    didDrag = false;
    startDetent = detent;
    startY = ev.clientY;
    startX = ev.clientX;
    lastY = startY;
    lastX = startX;
    lastT = performance.now();
    velY = 0;
    velX = 0;
    startTX = 0;
    activePointerId = ev.pointerId;
    // Don't capture yet — wait until horizontal intent is clear so
    // vertical scrolling in the pane still works.
  }

  function onPointerDown(ev) {
    if (isWide()) onWidePointerDown(ev);
    else onNarrowPointerDown(ev);
  }

  function onPointerMove(ev) {
    if (!dragging || !sheet) return;
    if (activePointerId != null && ev.pointerId !== activePointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - lastT);
    const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);

    if (pendingWideClose) {
      if (dist <= TAP_SLOP_PX) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      // Vertical scroll wins unless the gesture is clearly horizontal
      // and moving toward dismiss (right).
      if (Math.abs(dx) < Math.abs(dy) * 1.15 || dx <= 0) {
        dragging = false;
        pendingWideClose = false;
        dragKind = null;
        activePointerId = null;
        return;
      }
      pendingWideClose = false;
      didDrag = true;
      sheet.classList.add("is-dragging");
      if (scroll) scroll.style.overflow = "hidden";
      try {
        sheet.setPointerCapture(ev.pointerId);
      } catch (_) {
        /* ignore */
      }
      ev.preventDefault();
    }

    if (dist > TAP_SLOP_PX) didDrag = true;

    if (dragKind === "narrow") {
      const dy = startY - ev.clientY; // up = taller
      velY = ((lastY - ev.clientY) / dt) * 1000;
      lastY = ev.clientY;
      lastT = now;
      const minH = peekH();
      const maxH = fullH();
      const h = Math.max(minH, Math.min(maxH, startH + dy));
      sheet.style.height = `${h}px`;
      return;
    }

    // Wide horizontal
    const dx = ev.clientX - startX;
    velX = ((ev.clientX - lastX) / dt) * 1000;
    lastX = ev.clientX;
    lastT = now;
    const w = wideSheetWidth();
    const x = Math.max(0, Math.min(w, startTX + dx));
    sheet.style.transform = `translateX(${x}px)`;
  }

  function nearestNarrow(h, v) {
    const targets = [
      { name: "peek", h: peekH() },
      { name: "partial", h: partialH() },
      { name: "full", h: fullH() },
    ];
    const startIdx = Math.max(
      0,
      targets.findIndex((t) => t.name === startDetent),
    );
    const startTargetH = targets[startIdx].h;
    // Tiny moves / light flings stay put (native sheet feel).
    if (Math.abs(h - startTargetH) < 36 && Math.abs(v) < 1100) {
      return startDetent;
    }
    // Light velocity projection — short flings barely move the decision point.
    const projected = h + v * 0.05;
    const mid01 = (targets[0].h + targets[1].h) / 2;
    const mid12 = (targets[1].h + targets[2].h) / 2;
    let idx = projected < mid01 ? 0 : projected < mid12 ? 1 : 2;
    // Never skip a detent in one gesture.
    if (idx > startIdx + 1) idx = startIdx + 1;
    if (idx < startIdx - 1) idx = startIdx - 1;
    // Reaching full requires crossing well past the partial↔full midpoint
    // or a strong sustained fling from partial — not a short flick from peek.
    if (idx === 2 && startIdx < 2) {
      const need = mid12 + (targets[2].h - mid12) * 0.25;
      if (h < need && v < 1400) idx = 1;
    }
    return targets[idx].name;
  }

  function nearestWide(x, v) {
    const w = wideSheetWidth();
    if (w <= 0) return startDetent;
    if (Math.abs(x - (startDetent === "closed" ? w : 0)) < 28 && Math.abs(v) < 800) {
      return startDetent;
    }
    if (v > 900) return "closed";
    if (v < -900) return "open";
    return x > w * 0.45 ? "closed" : "open";
  }

  function onPointerUp(ev) {
    if (!dragging || !sheet) return;
    if (activePointerId != null && ev.pointerId !== activePointerId) return;
    const kind = dragKind;
    const wasPending = pendingWideClose;
    dragging = false;
    pendingWideClose = false;
    dragKind = null;
    activePointerId = null;
    sheet.classList.remove("is-dragging");
    if (scroll) scroll.style.overflow = "";

    if (wasPending && !didDrag) {
      // Tap on non-interactive pane chrome — ignore.
      return;
    }

    if (!didDrag) {
      if (kind === "narrow") {
        sheet.style.height = "";
        cycleDetent();
      } else if (kind === "wide-open") {
        // Tap on the edge hit zone opens the pane.
        clearInlineWide();
        setDetent("open");
      } else {
        clearInlineWide();
      }
      return;
    }

    if (kind === "narrow") {
      const h = sheet.getBoundingClientRect().height;
      sheet.style.height = "";
      setDetent(nearestNarrow(h, velY));
      return;
    }

    const m = /translateX\(([-\d.]+)px\)/.exec(sheet.style.transform || "");
    const x = m ? parseFloat(m[1]) : 0;
    clearInlineWide();
    setDetent(nearestWide(x, velX));
  }

  // Narrow: grabber only. Wide: document-level so edge-open works while closed.
  handle?.addEventListener("pointerdown", (ev) => {
    if (isWide()) return;
    onPointerDown(ev);
  });
  handle?.addEventListener("pointermove", onPointerMove);
  handle?.addEventListener("pointerup", onPointerUp);
  handle?.addEventListener("pointercancel", onPointerUp);
  if (handle) {
    handle.setAttribute(
      "aria-label",
      "Sheet handle — tap to resize, drag to adjust",
    );
  }

  document.addEventListener(
    "pointerdown",
    (ev) => {
      if (!isWide()) return;
      onWidePointerDown(ev);
    },
    { capture: true },
  );
  document.addEventListener("pointermove", onPointerMove, { capture: true });
  document.addEventListener("pointerup", onPointerUp, { capture: true });
  document.addEventListener("pointercancel", onPointerUp, { capture: true });

  const onWideChange = () => {
    sheet && (sheet.style.height = "");
    clearInlineWide();
    if (scroll) scroll.style.overflow = "";
    applyDefaultForViewport();
  };
  if (wideMq.addEventListener) wideMq.addEventListener("change", onWideChange);
  else wideMq.addListener(onWideChange);

  function syncTheme() {
    onTheme(darkMq.matches);
  }
  syncTheme();
  if (darkMq.addEventListener) darkMq.addEventListener("change", syncTheme);
  else darkMq.addListener(syncTheme);

  window.addEventListener("resize", () => {
    measurePartialHeight();
    notify();
  });

  applyDefaultForViewport();
  syncToggle();

  return {
    getDetent,
    getSafeInsets,
    onDetentChange,
    refreshPartialHeight,
    setDetent,
  };
}
