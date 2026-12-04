/**
 * Wire Home C-machine presses, switch focus, and inspector diagram (PR D).
 * Loaded with the switchMachine feature chunk after the model is up.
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

  function fireLiveSim(element, target) {
    const device = ctx.liveDevice?.(element);
    if (device?.deviceType !== "GenericSwitch" || !ctx.home?.simulation?.()) return;
    ctx.localPressAt.set(element.globalId, performance.now());
    ctx.home.press(element.globalId, { ...target, kind: "short" }).then(ctx.reportHomeFailure);
  }

  /**
   * @param {object} element
   * @param {{ rocker: string, position: "up" | "down" }} target
   * @param {{ feedback?: boolean, simulate?: boolean }} [opts]
   */
  function beginPress(element, target, { feedback = true, simulate = false } = {}) {
    if (!element?.globalId) return;
    runtime.press(element.globalId, target.rocker, target.position);
    ctx.fixtureModels.setHeld?.(element, target, true);
    if (feedback) ctx.switchFeedback(element, target);
    if (simulate) fireLiveSim(element, target);
    else if (!ctx.fixtureModels.placedFor?.(element)?.holder.visible) {
      ctx.pressSwitch(element);
    }
    ctx.viewDirty = true;
  }

  function endPress(element, target) {
    if (!element?.globalId) return;
    runtime.release(element.globalId, target.rocker, target.position);
    ctx.fixtureModels.setHeld?.(element, target, false);
    ctx.viewDirty = true;
  }

  /** Release an in-flight canvas hold (leave focus, blur, cancel). */
  function releaseActiveHold({ simulate = false } = {}) {
    stopHoldUi();
    if (!activeHold) return;
    const { element, rocker, position } = activeHold;
    activeHold = null;
    endPress(element, { rocker, position });
    if (simulate) fireLiveSim(element, { rocker, position });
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
    releaseActiveHold({ simulate: false });
    activeHold = {
      globalId: claim.element.globalId,
      rocker: claim.target.rocker,
      position: claim.target.position,
      element: claim.element,
    };
    // No live sim on pointerdown: a long-press-to-inspect on an unfocused
    // switch must not POST /simulate (today's behaviour). Sim fires on a
    // completed (non-cancelled) hold end instead.
    beginPress(claim.element, claim.target, { simulate: false });
    startHoldUi();
    return { suppressLongPress: focus.isFocused(claim.element.globalId) };
  }

  function onHoldEnd(detail = {}) {
    const cancelled = Boolean(detail.cancelled);
    releaseActiveHold({ simulate: !cancelled });
  }

  /** Walk / legacy tap path: press then release, with live sim. */
  function switchTap(element, hit) {
    const target = pressTarget(element, switchHitOffsets(element, hit));
    beginPress(element, target, { simulate: true });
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
            fireLiveSim(element, { rocker, position });
            ctx.switchUi?.refresh?.();
          },
          onHoldStart: () => {
            beginPress(element, { rocker, position }, { simulate: false });
            startHoldUi();
          },
          onHoldEnd: () => {
            stopHoldUi();
            endPress(element, { rocker, position });
            fireLiveSim(element, { rocker, position });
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
    releaseActiveHold({ simulate: false });
    if (element?.type === "IfcSwitchingDevice") {
      focus.enter(element);
      uiRocker = rockersOf(element)[0];
      runtime.ensure(element.globalId, uiRocker);
    } else {
      focus.leave();
      uiRocker = null;
    }
  }

  function onLeaveInfo() {
    releaseActiveHold({ simulate: false });
    focus.leave();
    uiRocker = null;
  }

  function onBlur() {
    releaseActiveHold({ simulate: false });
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
      renderSwitchPanel(host, snap, { t: tr });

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
    refresh() {
      ctx.ifcUi?.refresh?.();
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
