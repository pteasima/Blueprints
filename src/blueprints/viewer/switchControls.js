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

  function beginPress(element, target, { feedback = true } = {}) {
    if (!element?.globalId) return;
    runtime.press(element.globalId, target.rocker, target.position);
    ctx.fixtureModels.setHeld?.(element, target, true);
    if (feedback) ctx.switchFeedback(element, target);
    // Live mode: keep today's simulation-press POST (short) alongside local C.
    const device = ctx.liveDevice?.(element);
    if (device?.deviceType === "GenericSwitch" && ctx.home?.simulation?.()) {
      ctx.localPressAt.set(element.globalId, performance.now());
      ctx.home.press(element.globalId, { ...target, kind: "short" }).then(ctx.reportHomeFailure);
    } else if (!ctx.fixtureModels.placedFor?.(element)?.holder.visible) {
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
    activeHold = {
      globalId: claim.element.globalId,
      rocker: claim.target.rocker,
      position: claim.target.position,
      element: claim.element,
    };
    beginPress(claim.element, claim.target);
    startHoldUi();
    return { suppressLongPress: focus.isFocused(claim.element.globalId) };
  }

  function onHoldEnd() {
    stopHoldUi();
    if (!activeHold) return;
    const { element, rocker, position } = activeHold;
    activeHold = null;
    endPress(element, { rocker, position });
    ctx.switchUi?.refresh?.();
  }

  /** Walk / legacy tap path: press then release. */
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
            // Click fallback: tap.
            runtime.tap(element.globalId, rocker, position);
            ctx.fixtureModels.press?.(element, { rocker, position });
            ctx.switchFeedback(element, { rocker, position });
            const device = ctx.liveDevice?.(element);
            if (device?.deviceType === "GenericSwitch" && ctx.home?.simulation?.()) {
              ctx.localPressAt.set(element.globalId, performance.now());
              ctx.home
                .press(element.globalId, { rocker, position, kind: "short" })
                .then(ctx.reportHomeFailure);
            }
            ctx.switchUi?.refresh?.();
          },
          onHoldStart: () => {
            beginPress(element, { rocker, position });
            startHoldUi();
          },
          onHoldEnd: () => {
            stopHoldUi();
            endPress(element, { rocker, position });
            ctx.switchUi?.refresh?.();
          },
        });
      }
    });
    return actions;
  }

  // Replace offline / live switch handlers with C-machine-aware ones.
  ctx.liveSwitchTap = switchTap;
  ctx.liveSwitchActions = switchActions;

  ctx.doorCtrlOptsHold = { onHoldStart, onHoldEnd };
  // Door controller was already created; patch through a side channel on ctx
  // that main.js installs when constructing the controller. If already live,
  // assign onto the options object main kept — see wireDoorHold below.
  wireDoorHold(ctx, onHoldStart, onHoldEnd);

  function onInspectElement(element) {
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
    focus.leave();
    uiRocker = null;
  }

  ctx.switchInspect = { onInspectElement, onLeaveInfo };

  /**
   * Extra inspector block: diagram + holdable actions live in ifcInspector
   * via opts.switchPanel.
   */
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
  return { focus, onHoldStart, onHoldEnd, switchTap, switchActions };
}

/**
 * Door controller reads hold callbacks from opts; main.js passes ctx.doorHold.
 * @param {object} ctx
 * @param {Function} onHoldStart
 * @param {Function} onHoldEnd
 */
function wireDoorHold(ctx, onHoldStart, onHoldEnd) {
  ctx.doorHold = { onHoldStart, onHoldEnd };
}
