/**
 * Phone toolbar: one compact row. Buttons that do not fit move into a "More"
 * menu (secondary tools first). Buttons keep their ids, listeners and hidden
 * state; only their parent changes. Desktop is untouched.
 */
import { getLocale } from "./i18n.js";

/** Portrait phones, and phones held in landscape. */
const COMPACT = "(max-width: 767px), (max-height: 500px) and (pointer: coarse)";
/** Moved into the menu first → last. Home, Switch and AR stay in the bar. */
const OVERFLOW_ORDER = ["drawing", "edit", "measure", "walk", "labels"];

const STYLE = `
.chrome-more { display: none; }
/* .chrome-btn sets display:inline-flex, which otherwise overrides [hidden]. */
.top-chrome .chrome-btn[hidden],
.chrome-menu .chrome-btn[hidden] { display: none !important; }
#err { top: calc(var(--toolbar-bottom, calc(var(--safe-t) + 3.25rem)) + 10px); }
@media (max-width: 767px), (max-height: 500px) and (pointer: coarse) {
  .top-chrome-start { flex-wrap: nowrap; gap: 6px; }
  .top-chrome .chrome-btn {
    box-sizing: border-box;
    flex: 0 0 auto;
    height: 2.75rem;
    /* ID rules in chrome.js set min-width:auto; touch targets still need 44px. */
    min-width: max(44px, 2.75rem) !important;
    padding: 0 0.7rem;
    font-size: 0.82rem;
  }
  .chrome-more:not([hidden]) { display: inline-flex; margin-left: auto; width: 2.75rem; padding: 0; }
  .chrome-more.has-active { box-shadow: inset 0 0 0 1.5px var(--accent), var(--shadow); color: var(--accent); }
}
@media (min-width: 768px) and (max-height: 500px) and (pointer: coarse) {
  /* Landscape phone: keep More next to the tools, left of the side sheet. */
  .chrome-more:not([hidden]) { margin-left: 0; }
}
.chrome-menu {
  position: fixed;
  z-index: 6;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 11rem;
  max-width: calc(100vw - var(--safe-l, 0px) - var(--safe-r, 0px) - 16px);
  max-height: calc(100dvh - var(--toolbar-bottom, 4rem) - var(--safe-b, 0px) - 18px);
  overflow: auto;
  overscroll-behavior: contain;
  padding: 6px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  background: var(--bg);
  box-shadow: var(--shadow);
}
.chrome-menu[hidden] { display: none; }
.chrome-menu .chrome-btn {
  box-sizing: border-box;
  justify-content: flex-start;
  flex: 0 0 auto;
  width: 100%;
  min-height: 2.75rem;
  height: 2.75rem;
  padding: 0 0.85rem;
  border-radius: 12px;
  box-shadow: none;
  border-color: transparent;
  background: transparent;
  font-size: 0.9rem;
}
.chrome-menu .chrome-btn.is-active {
  background: var(--fill);
  box-shadow: none;
  color: var(--accent);
}
.chrome-menu .chrome-btn:active { background: var(--fill); }
@media (prefers-reduced-motion: reduce) {
  .chrome-more, .chrome-menu .chrome-btn { transition: none; }
}
`;

/**
 * @param {() => void} [onChange]
 */
export function initChromeOverflow(onChange) {
  const bar = document.getElementById("top-chrome");
  const start = bar?.querySelector(".top-chrome-start");
  if (!bar || !start) return null;
  if (!document.getElementById("chrome-overflow-style")) {
    const style = document.createElement("style");
    style.id = "chrome-overflow-style";
    style.textContent = STYLE;
    document.head.append(style);
  }

  const more = document.createElement("button");
  more.type = "button";
  more.id = "chrome-more";
  more.className = "chrome-btn chrome-more";
  more.hidden = true;
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  more.setAttribute("aria-controls", "chrome-menu");
  more.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>';

  const menu = document.createElement("div");
  menu.id = "chrome-menu";
  menu.className = "chrome-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  document.body.append(menu);

  /** @type {HTMLElement[]} */
  const original = /** @type {HTMLElement[]} */ ([...start.children]);
  const mq = window.matchMedia(COMPACT);
  let scheduled = 0;
  let keyboardMenu = false;

  const textOf = (el) => (el.textContent || "").trim() || el.getAttribute("aria-label") || el.getAttribute("title") || "";
  const isEmpty = (el) => el !== more && !textOf(el) && !el.querySelector("svg:not([aria-hidden]), img");
  const shown = (el) =>
    !el.hidden && getComputedStyle(el).display !== "none" && !isEmpty(el);

  /** Menu buttons and links that keyboard navigation can focus. */
  function menuItems() {
    return /** @type {HTMLElement[]} */ ([...menu.children]).filter(
      (el) => el.matches("button, a[href]") && !el.disabled && shown(el),
    );
  }

  function openFromKeyboard(last = false) {
    keyboardMenu = true;
    const items = menuItems();
    const target = last ? items[items.length - 1] : items[0];
    target?.focus();
  }

  function setOpen(open) {
    menu.hidden = !open;
    more.setAttribute("aria-expanded", open ? "true" : "false");
    more.classList.toggle("is-active", open);
    if (open) {
      const r = more.getBoundingClientRect();
      menu.style.top = `${Math.round(r.bottom + 6)}px`;
      const right = Math.max(8, window.innerWidth - r.right);
      menu.style.left = "";
      menu.style.right = `${Math.round(Math.min(right, window.innerWidth - menu.offsetWidth - 8))}px`;
    }
    syncMore();
  }

  function syncMore() {
    const label = getLocale() === "cs" ? "Další nástroje" : "More tools";
    more.setAttribute("aria-label", label);
    more.title = label;
    const active = [...menu.children].some(
      (el) => !el.hidden && !el.disabled && el.id !== "labels" && el.classList.contains("is-active"),
    );
    more.classList.toggle("has-active", active && menu.hidden);
  }

  function collectButtons() {
    for (const el of [...start.children]) {
      if (el === more || original.includes(el)) continue;
      const idx = original.findIndex(
        (o) => Boolean(el.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING),
      );
      if (idx < 0) original.push(el);
      else original.splice(idx, 0, el);
    }
  }

  function publishToolbar() {
    let bottom = 0;
    for (const el of bar.querySelectorAll("a, button")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) bottom = Math.max(bottom, r.bottom);
    }
    if (bottom > 0) document.documentElement.style.setProperty("--toolbar-bottom", `${Math.ceil(bottom)}px`);
  }

  function layout() {
    scheduled = 0;
    mo.disconnect();
    // Moving toolbar controls between parents drops focus; keep keyboard focus.
    const active = document.activeElement;
    const previousFocus =
      keyboardMenu && active instanceof HTMLElement && (active === more || bar.contains(active) || menu.contains(active))
        ? active
        : null;
    try {
      collectButtons();
      const wasOpen = !menu.hidden;
      for (const el of original) {
        start.append(el);
        // Never show a blank control (for example an unlabelled Edit button).
        if (isEmpty(el)) el.style.display = "none";
        else if (el.dataset.chromeEmpty) el.style.removeProperty("display");
        if (isEmpty(el)) el.dataset.chromeEmpty = "1";
        else delete el.dataset.chromeEmpty;
      }
      start.append(more);
      more.hidden = true;

      if (mq.matches) {
        const gap = parseFloat(getComputedStyle(start).columnGap) || 6;
        let avail = bar.getBoundingClientRect().width;
        const end = bar.querySelector(".top-chrome-end");
        const endW = end ? end.getBoundingClientRect().width : 0;
        if (endW > 0) avail -= endW + (parseFloat(getComputedStyle(bar).columnGap) || 8);
        // Landscape phone: the controls sheet is on the right.
        const sheet = document.getElementById("sheet");
        if (sheet && window.innerWidth >= 768 && sheet.dataset.detent === "open") {
          const left = start.getBoundingClientRect().left;
          avail = Math.min(avail, sheet.getBoundingClientRect().left - left - 12);
        }
        const total = () => {
          const els = [...start.children].filter(shown);
          return els.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0) + gap * Math.max(0, els.length - 1);
        };
        if (total() > avail + 0.5) {
          more.hidden = false;
          const order = [
            ...OVERFLOW_ORDER.map((id) => original.find((el) => el.id === id)).filter(Boolean),
            ...[...original].reverse().filter(
              (el) => !OVERFLOW_ORDER.includes(el.id) && !["home", "switch-lab", "ar"].includes(el.id),
            ),
          ];
          for (const el of order) {
            if (total() <= avail + 0.5) break;
            if (shown(el)) menu.append(el);
          }
          const items = [...menu.children].sort((a, b) => original.indexOf(a) - original.indexOf(b));
          for (const el of items) menu.append(el);
        }
        if (![...menu.children].some(shown)) more.hidden = true;
      }
      for (const el of start.children) {
        if (el.getAttribute("role") === "menuitem") el.removeAttribute("role");
      }
      for (const el of menu.children) el.setAttribute("role", "menuitem");
      setOpen(wasOpen && !more.hidden);
      if (previousFocus && (document.activeElement === document.body || document.activeElement === previousFocus)) {
        let target = previousFocus;
        if (target.disabled || target.getClientRects().length === 0) {
          target = (!menu.hidden ? menuItems()[0] : null) || more;
        }
        if (target !== document.activeElement && target.getClientRects().length > 0) {
          target.focus({ preventScroll: true });
        }
      }
      publishToolbar();
    } finally {
      observe();
    }
    onChange?.();
  }

  function schedule() {
    if (scheduled) return;
    scheduled = requestAnimationFrame(layout);
  }

  const mo = new MutationObserver((records) => {
    const relevant = records.some((r) => r.target !== more && !more.contains(r.target));
    if (relevant) schedule();
  });
  function observe() {
    const opts = {
      attributes: true,
      attributeOldValue: false,
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ["hidden", "class", "disabled", "aria-label"],
    };
    mo.observe(bar, opts);
    mo.observe(menu, opts);
  }

  start.append(more);
  more.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(menu.hidden);
    // Enter and Space produce a click with detail 0; pointer clicks do not.
    if (!menu.hidden && e.detail === 0) openFromKeyboard();
  });
  menu.addEventListener("click", (e) => {
    const item = e.target.closest("button, a");
    if (item && !item.disabled) {
      const restore = keyboardMenu && e.detail === 0;
      setOpen(false);
      // The action may have moved focus itself (for example into the canvas).
      if (restore && (document.activeElement === document.body || document.activeElement === more || menu.contains(document.activeElement) || document.activeElement === item)) {
        more.focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener("pointerdown", (e) => {
    keyboardMenu = false;
    if (menu.hidden) return;
    if (menu.contains(e.target) || more.contains(e.target)) return;
    setOpen(false);
  });
  function closeToMore() {
    keyboardMenu = true;
    setOpen(false);
    more.focus();
  }

  document.addEventListener("keydown", (e) => {
    if (!menu.hidden && (e.key === "Escape" || e.key === "Tab")) {
      if (e.key === "Tab") e.preventDefault();
      closeToMore();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const key = e.key;
    if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") return;
    if (menu.hidden) {
      if (e.target === more && (key === "ArrowDown" || key === "ArrowUp")) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(true);
        openFromKeyboard(key === "ArrowUp");
      }
      return;
    }
    if (e.target !== more && e.target !== document.body && !menu.contains(/** @type {Node} */ (e.target))) return;
    const items = menuItems();
    if (!items.length) return;
    const index = items.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    let next = 0;
    if (key === "End") next = items.length - 1;
    else if (key === "ArrowDown") next = index < 0 ? 0 : (index + 1) % items.length;
    else if (key === "ArrowUp") next = index <= 0 ? items.length - 1 : index - 1;
    e.preventDefault();
    e.stopPropagation();
    keyboardMenu = true;
    items[next].focus();
  });
  observe();
  const sheet = document.getElementById("sheet");
  if (sheet) new MutationObserver(schedule).observe(sheet, { attributes: true, attributeFilter: ["data-detent"] });
  window.addEventListener("resize", schedule);
  mq.addEventListener?.("change", schedule);
  if (document.fonts?.ready) document.fonts.ready.then(schedule);
  schedule();
  return { layout, menu, more };
}
