/**
 * Phone toolbar: one compact row. Buttons that do not fit move into a "More"
 * menu (secondary tools first), so the bar never wraps to a second row and
 * nothing in the scene renders underneath a second row.
 *
 * Buttons keep their ids, listeners and hidden state; they only change parent.
 * Wide layouts are untouched.
 */

const NARROW = "(max-width: 767px)";
/** Moved into the menu first → last. Home, Switch and AR stay in the bar. */
const OVERFLOW_ORDER = ["drawing", "labels", "edit", "measure", "walk"];

const STYLE = `
.chrome-more { display: none; }
/* .chrome-btn sets display:inline-flex, which overrode the hidden attribute:
   Labels and Drawing showed (disabled) on the default view and took a slot. */
.top-chrome .chrome-btn[hidden],
.chrome-menu .chrome-btn[hidden] { display: none !important; }
.chrome-menu {
  position: fixed;
  z-index: 6;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 10.5rem;
  padding: 6px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  background: var(--glass-strong);
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.7);
  backdrop-filter: blur(var(--blur)) saturate(1.7);
}
.chrome-menu[hidden] { display: none; }
.chrome-menu > .chrome-btn {
  justify-content: flex-start;
  width: 100%;
  min-height: 2.75rem;
  height: 2.75rem;
  border-radius: 12px;
  box-shadow: none;
  border-color: transparent;
  background: transparent;
}
.chrome-menu > .chrome-btn:active { background: var(--fill); }
@media (max-width: 767px) {
  .top-chrome-start { flex-wrap: nowrap; }
  .top-chrome .chrome-btn { height: 2.75rem; min-width: 2.75rem; }
  .chrome-more:not([hidden]) { display: inline-flex; }
  .chrome-more svg { display: block; }
}
`;

function injectStyle() {
  if (document.getElementById("chrome-overflow-style")) return;
  const style = document.createElement("style");
  style.id = "chrome-overflow-style";
  style.textContent = STYLE;
  document.head.append(style);
}

export function initChromeOverflow() {
  const bar = document.getElementById("top-chrome");
  const start = bar?.querySelector(".top-chrome-start");
  if (!bar || !start) return null;
  injectStyle();

  const more = document.createElement("button");
  more.type = "button";
  more.id = "chrome-more";
  more.className = "chrome-btn chrome-more";
  more.hidden = true;
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  more.setAttribute("aria-label", "More tools");
  more.title = "More tools";
  more.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>';

  const menu = document.createElement("div");
  menu.id = "chrome-menu";
  menu.className = "chrome-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  document.body.append(menu);

  /** Original order of the start group, captured once. */
  const original = [...start.children];
  const mq = window.matchMedia(NARROW);
  let scheduled = 0;

  function setOpen(open) {
    menu.hidden = !open;
    more.setAttribute("aria-expanded", open ? "true" : "false");
    more.classList.toggle("is-active", open);
    if (open) placeMenu();
  }

  function placeMenu() {
    const r = more.getBoundingClientRect();
    menu.style.top = `${Math.round(r.bottom + 6)}px`;
    const width = menu.offsetWidth || 168;
    const left = Math.min(Math.max(8, r.right - width), window.innerWidth - width - 8);
    menu.style.left = `${Math.round(left)}px`;
  }

  /**
   * Put every button back in the bar in DOM order. Buttons that arrive later
   * (Edit is added by the lazy edit chunk) slot in before their next known
   * neighbour.
   */
  function restoreAll() {
    for (const el of [...start.children]) {
      if (el !== more && !original.includes(el)) {
        const idx = original.findIndex((o) => Boolean(el.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING));
        if (idx < 0) original.push(el);
        else original.splice(idx, 0, el);
      }
    }
    for (const el of [...menu.children]) {
      if (!original.includes(el)) original.push(el);
    }
    // Menu items keep their relative order from OVERFLOW_ORDER / DOM; rebuild
    // the bar: known buttons in original order.
    for (const el of original) start.append(el);
    start.append(more);
  }

  function visibleButtons() {
    return original.filter((el) => !el.hidden && getComputedStyle(el).display !== "none");
  }

  function layout() {
    scheduled = 0;
    setOpen(false);
    restoreAll();
    if (!mq.matches) {
      more.hidden = true;
      return;
    }
    const gap = parseFloat(getComputedStyle(start).columnGap || "8") || 8;
    const avail = start.clientWidth;
    const widthOf = (el) => el.getBoundingClientRect().width;
    const total = () => {
      const els = [...start.children].filter((el) => !el.hidden && getComputedStyle(el).display !== "none");
      return els.reduce((s, el) => s + widthOf(el), 0) + gap * Math.max(0, els.length - 1);
    };
    if (total() <= avail + 0.5) {
      more.hidden = true;
      return;
    }
    more.hidden = false;
    const movable = OVERFLOW_ORDER.map((id) => document.getElementById(id)).filter(
      (el) => el && el.parentElement === start && !el.hidden,
    );
    for (const el of movable) {
      if (total() <= avail + 0.5) break;
      menu.append(el);
    }
    // Unknown buttons added later (not in OVERFLOW_ORDER) overflow last.
    if (total() > avail + 0.5) {
      const rest = visibleButtons().filter(
        (el) => el.parentElement === start && !["home", "switch-lab", "ar"].includes(el.id),
      );
      for (const el of rest.reverse()) {
        if (total() <= avail + 0.5) break;
        menu.append(el);
      }
    }
    // Keep the menu in toolbar order.
    const items = [...menu.children].sort((a, b) => original.indexOf(a) - original.indexOf(b));
    for (const el of items) menu.append(el);
    if (!menu.children.length) more.hidden = true;
    syncMoreActive();
  }

  function syncMoreActive() {
    const anyActive = [...menu.children].some((el) => el.classList.contains("is-active"));
    more.classList.toggle("has-active", anyActive && menu.hidden);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = requestAnimationFrame(layout);
  }

  start.append(more);
  more.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(menu.hidden);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("button, a")) setOpen(false);
  });
  document.addEventListener("pointerdown", (e) => {
    if (menu.hidden) return;
    if (menu.contains(e.target) || more.contains(e.target)) return;
    setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) setOpen(false);
  });
  const mo = new MutationObserver(schedule);
  mo.observe(bar, { attributes: true, childList: true, subtree: true, attributeFilter: ["hidden", "class"] });
  mo.observe(menu, { attributes: true, childList: true, subtree: true, attributeFilter: ["hidden", "class"] });
  window.addEventListener("resize", schedule);
  mq.addEventListener?.("change", schedule);
  if (document.fonts?.ready) document.fonts.ready.then(schedule);
  schedule();
  return { layout, menu, more };
}
