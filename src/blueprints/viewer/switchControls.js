/**
 * Wire Home C-machine presses, switch focus, and inspector diagram (PR D / E).
 * Loaded with the switchMachine feature chunk after the model is up.
 *
 * Live mode: FSM taps do not call /simulate/.../press (PR E); the outbox drain
 * posts on/off, channels, and cover commands instead.
 */
import { pressTarget, rockersOf } from "./homeLive.js";
import { createSwitchFocus } from "./switchFocus.js";
import { renderSwitchPanel } from "./switchDiagram.js";
import { t as tr } from "./i18n.js";

/**
 * @param {object} ctx
 * @param {Awaited<ReturnType<import("./switchMachine.js").createSwitchRuntime>>} runtime
 */
export function attachSwitchControls(ctx, runtime) {
  const focus = createSwitchFocus(ctx);
  ctx.switchFocus = focus;

  /** @type {{ globalId: string, rocker: string, position: "up" | "down", element: object } | null} */
  let activeHold = null;
  /** @type {string | null} */
  let uiRocker = null;
  /** GlobalId of the switch whose info page is open, or null. */
  let inspectedId = null;
  let refreshQueued = false;

  /**
   * Coalesce inspector refreshes to one per animation frame. The inspector
   * rebuilds its whole DOM (and the switch diagram) on every refresh.
   */
  function queueInspectorRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    const run = () => {
      refreshQueued = false;
      ctx.ifcUi?.refresh?.();
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(run);
    else setTimeout(run, 16);
  }
  /** @type {ReturnType<typeof setInterval> | null} */
  let holdUiTimer = null;

  function stopHoldUi() {
    if (holdUiTimer != null) {
      clearInterval(holdUiTimer);
      holdUiTimer = null;
    }
  }

  function startHoldUi() {
    stopHoldUi();
    // Long-press progress / blind-idle bars need frames between wasm events.
    holdUiTimer = setInterval(() => ctx.switchUi?.refresh?.(), 50);
  }

  function switchHitOffsets(element, hit) {
    return ctx.switchHitOffsets(element, hit);
  }

  /**
   * @param {object} element
   * @param {{ rocker: string, position: "up" | "down" }} target
   * @param {{ feedback?: boolean }} [opts]
   */
  function eventTime(ev) {
    const ts = ev?.timeStamp;
    if (typeof ts !== "number" || !Number.isFinite(ts) || ts <= 0) return undefined;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    return Math.abs(now - ts) <= 5000 ? ts : undefined;
  }

  function beginPress(element, target, { feedback = true, at } = {}) {
    if (!element?.globalId) return;
    runtime.press(element.globalId, target.rocker, target.position, at);
    ctx.fixtureModels.setHeld?.(element, target, true);
    if (feedback) ctx.switchFeedback(element, target);
    if (!ctx.fixtureModels.placedFor?.(element)?.holder.visible) {
      ctx.pressSwitch(element);
    }
    ctx.viewDirty = true;
  }

  function endPress(element, target, { at } = {}) {
    if (!element?.globalId) return;
    runtime.release(element.globalId, target.rocker, target.position, at);
    ctx.fixtureModels.setHeld?.(element, target, false);
    ctx.viewDirty = true;
  }

  /** Release an in-flight canvas hold (leave focus, blur, cancel). */
  function releaseActiveHold() {
    stopHoldUi();
    if (!activeHold) return;
    const { element, rocker, position } = activeHold;
    activeHold = null;
    endPress(element, { rocker, position });
    ctx.switchUi?.refresh?.();
  }

  function claimFromResolved(found) {
    if (!found?.claim || !found.hit?.object) return null;
    const element = ctx.elementFromMesh(found.hit.object);
    if (!element || element.type !== "IfcSwitchingDevice") return null;
    const target = pressTarget(element, switchHitOffsets(element, found.hit));
    return { element, target };
  }

  function onHoldStart(pt) {
    if (!ctx.doorCtrl?.resolveAt || ctx.doorInputBlocked() || ctx.editMode?.blocksTaps()) {
      return false;
    }
    const found = ctx.doorCtrl.resolveAt(pt);
    const claim = claimFromResolved(found);
    if (!claim) return false;
    // Drop any previous stuck hold before starting a new one.
    releaseActiveHold();
    activeHold = {
      globalId: claim.element.globalId,
      rocker: claim.target.rocker,
      position: claim.target.position,
      element: claim.element,
    };
    beginPress(claim.element, claim.target, { at: eventTime(pt) });
    startHoldUi();
    return { suppressLongPress: focus.isFocused(claim.element.globalId) };
  }

  function onHoldEnd(detail = {}) {
    const cancelled = Boolean(detail.cancelled);
    if (cancelled) {
      releaseActiveHold();
      return;
    }
    stopHoldUi();
    if (!activeHold) return;
    const { element, rocker, position } = activeHold;
    activeHold = null;
    endPress(element, { rocker, position }, { at: eventTime(detail) });
    ctx.switchUi?.refresh?.();
  }

  /** Walk / legacy tap path: press then release (outbox drain handles Home). */
  function switchTap(element, hit) {
    const target = pressTarget(element, switchHitOffsets(element, hit));
    beginPress(element, target);
    endPress(element, target);
  }

  function switchActions(element) {
    const rockers = rockersOf(element);
    const actions = [];
    rockers.forEach((rocker, i) => {
      for (const position of /** @type {const} */ (["up", "down"])) {
        const word = tr(position === "up" ? "home.up" : "home.down");
        actions.push({
          id: `switch-${rocker}-${position}`,
          labelKey: position === "up" ? "home.up" : "home.down",
          label: rockers.length > 1 ? `${i + 1} ${word}` : word,
          holdable: true,
          rocker,
          position,
          run: () => {
            runtime.tap(element.globalId, rocker, position);
            ctx.fixtureModels.press?.(element, { rocker, position });
            ctx.switchFeedback(element, { rocker, position });
            ctx.switchUi?.refresh?.();
          },
          onHoldStart: (ev) => {
            beginPress(element, { rocker, position }, { at: eventTime(ev) });
            startHoldUi();
          },
          onHoldEnd: (ev) => {
            stopHoldUi();
            endPress(element, { rocker, position }, { at: eventTime(ev) });
            ctx.switchUi?.refresh?.();
          },
        });
      }
    });
    return actions;
  }

  ctx.liveSwitchTap = switchTap;
  ctx.liveSwitchActions = switchActions;
  wireDoorHold(ctx, onHoldStart, onHoldEnd);

  function onInspectElement(element) {
    // Leaving or swapping focus mid-hold must release node + tilt.
    releaseActiveHold();
    if (element?.type === "IfcSwitchingDevice") {
      focus.enter(element);
      uiRocker = rockersOf(element)[0];
      inspectedId = element.globalId;
      runtime.ensure(element.globalId, uiRocker);
    } else {
      focus.leave();
      uiRocker = null;
      inspectedId = null;
    }
  }

  function onLeaveInfo() {
    releaseActiveHold();
    focus.leave();
    uiRocker = null;
    inspectedId = null;
  }

  function onBlur() {
    releaseActiveHold();
  }

  if (typeof window !== "undefined") {
    window.addEventListener("blur", onBlur);
  }

  ctx.switchInspect = { onInspectElement, onLeaveInfo, releaseActiveHold };

  ctx.switchPanel = {
    /**
     * @param {HTMLElement} host
     * @param {object} element
     */
    render(host, element) {
      if (!element || element.type !== "IfcSwitchingDevice") {
        host.replaceChildren();
        return;
      }
      const rockers = rockersOf(element);
      if (!uiRocker || !rockers.includes(uiRocker)) uiRocker = rockers[0];
      const snap = runtime.snapshot(element.globalId, uiRocker);
      const live = ctx.home?.isLive?.() === true;
      renderSwitchPanel(host, snap, { t: tr, live });

      if (rockers.length > 1) {
        const seg = document.createElement("div");
        seg.className = "seg";
        seg.style.margin = "0.4rem 0";
        for (const r of rockers) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = r;
          if (r === uiRocker) btn.classList.add("is-active");
          btn.addEventListener("click", () => {
            uiRocker = r;
            runtime.ensure(element.globalId, r);
            ctx.switchPanel.render(host, element);
          });
          seg.append(btn);
        }
        host.prepend(seg);
      }
    },
    /**
     * @param {{ globalId?: string, rocker?: string }} [snap] changed rocker,
     *   when the refresh comes from a machine change
     */
    refresh(snap) {
      // A change on another switch (or the other rocker) does not alter the
      // open switch panel; skip the full inspector rebuild.
      if (snap?.globalId) {
        if (!inspectedId || snap.globalId !== inspectedId) return;
        if (uiRocker && snap.rocker && snap.rocker !== uiRocker) return;
      }
      queueInspectorRefresh();
    },
  };

  ctx.switchUi = ctx.switchPanel;
  return { focus, onHoldStart, onHoldEnd, switchTap, switchActions, releaseActiveHold };
}

/**
 * @param {object} ctx
 * @param {Function} onHoldStart
 * @param {Function} onHoldEnd
 */
function wireDoorHold(ctx, onHoldStart, onHoldEnd) {
  ctx.doorHold = { onHoldStart, onHoldEnd };
}
