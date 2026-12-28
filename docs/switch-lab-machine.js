/**
 * Pure Switch Lab state machine (Petr light-switch playground, 2026-12-28).
 *
 * Deterministic: inject `now` and drive timers with `tick(at)`. No DOM, no
 * Home wasm — this is the tweakable playground next to the firmware machine.
 *
 * Spec: docs/design/switch-lab.md
 */

/** @typedef {"off" | "ambient" | "task" | "full"} LightScene */
/** @typedef {"manual" | "autonomous"} RoomMode */
/** @typedef {"light" | "blinds"} ControlMode */
/** @typedef {"up" | "down"} Side */
/** @typedef {"idle" | "auto_up" | "auto_down" | "jog_up" | "jog_down"} BlindMotion */
/** @typedef {"pressdown" | "release" | "hold" | "combo" | "timeout" | "multi"} TriggerKind */

/**
 * @typedef {object} Timing
 * @property {number} longPressMs
 * @property {number} downUpComboMs
 * @property {number} multiDownWindowMs
 * @property {number} blindsInactivityMs
 * @property {number} fadeUpMs
 * @property {number} fadeDownMs
 * @property {number} flashPulseMs
 * @property {number} flashCount
 * @property {number} blindsTravelMs
 */

/** @type {Timing} */
export const DEFAULT_TIMING = Object.freeze({
  longPressMs: 500,
  downUpComboMs: 450,
  multiDownWindowMs: 400,
  blindsInactivityMs: 10000,
  fadeUpMs: 150,
  fadeDownMs: 1400,
  flashPulseMs: 90,
  flashCount: 3,
  blindsTravelMs: 2800,
});

/** Scene channel levels: warm + cool, 0–100. */
export const SCENE_LEVELS = Object.freeze({
  off: Object.freeze({ warm: 0, cool: 0 }),
  ambient: Object.freeze({ warm: 28, cool: 0 }),
  task: Object.freeze({ warm: 72, cool: 38 }),
  full: Object.freeze({ warm: 100, cool: 100 }),
});

/** Rank for fade direction (higher = more light). */
const SCENE_RANK = Object.freeze({ off: 0, ambient: 1, task: 2, full: 3 });

/**
 * Static graph for the SVG diagram (nodes + labelled edges).
 * Runtime highlighting uses live state; this describes the intended grammar.
 */
export const GRAPH = Object.freeze({
  lightStates: [
    { id: "off", label: "OFF" },
    { id: "ambient", label: "AMBIENT" },
    { id: "task", label: "TASK" },
    { id: "full", label: "FULL" },
  ],
  lightBadges: [
    { id: "room_reset", label: "ROOM RESET" },
    { id: "reserved_2x", label: "2× DOWN" },
    { id: "reserved_3x", label: "3× DOWN" },
  ],
  blindStates: [
    { id: "blinds_idle", label: "BLINDS IDLE" },
    { id: "auto_up", label: "AUTO UP" },
    { id: "auto_down", label: "AUTO DOWN" },
    { id: "jog_up", label: "JOG UP" },
    { id: "jog_down", label: "JOG DOWN" },
  ],
  transitions: [
    { from: "off", to: "ambient", trigger: "pressdown", label: "Up", edge: "up" },
    { from: "ambient", to: "task", trigger: "pressdown", label: "Up", edge: "up" },
    { from: "off", to: "full", trigger: "hold", label: "Up hold", edge: "up" },
    { from: "ambient", to: "full", trigger: "hold", label: "Up hold", edge: "up" },
    { from: "task", to: "ambient", trigger: "release", label: "Up short", edge: "up" },
    { from: "task", to: "full", trigger: "hold", label: "Up hold", edge: "up" },
    { from: "full", to: "task", trigger: "pressdown", label: "Up", edge: "up" },
    { from: "*", to: "off", trigger: "pressdown", label: "Down short", edge: "down" },
    { from: "*", to: "room_reset", trigger: "hold", label: "Down hold", edge: "down" },
    { from: "*", to: "reserved_2x", trigger: "multi", label: "2× Down", edge: "down" },
    { from: "*", to: "reserved_3x", trigger: "multi", label: "3× Down", edge: "down" },
    { from: "*", to: "blinds_idle", trigger: "combo", label: "Down→Up", edge: "combo" },
    { from: "blinds_idle", to: "auto_up", trigger: "release", label: "Up short", edge: "up" },
    { from: "blinds_idle", to: "auto_down", trigger: "release", label: "Down short", edge: "down" },
    { from: "blinds_idle", to: "jog_up", trigger: "hold", label: "Up hold", edge: "up" },
    { from: "blinds_idle", to: "jog_down", trigger: "hold", label: "Down hold", edge: "down" },
    { from: "blinds_idle", to: "*", trigger: "timeout", label: "10 s idle", edge: "timeout" },
    { from: "blinds_idle", to: "*", trigger: "combo", label: "Down→Up exit", edge: "combo" },
  ],
});

/**
 * @param {Partial<Timing>} [partial]
 * @returns {Timing}
 */
export function mergeTiming(partial = {}) {
  return { ...DEFAULT_TIMING, ...partial };
}

/**
 * @param {LightScene} from
 * @param {LightScene} to
 * @param {Timing} timing
 */
export function fadeMsFor(from, to, timing) {
  if (SCENE_RANK[to] > SCENE_RANK[from]) return timing.fadeUpMs;
  if (SCENE_RANK[to] < SCENE_RANK[from]) return timing.fadeDownMs;
  return timing.fadeUpMs;
}

/**
 * @param {{
 *   now?: () => number,
 *   timing?: Partial<Timing>,
 *   onEvent?: (ev: object) => void,
 *   onChange?: (snap: object) => void,
 * }} [opts]
 */
export function createSwitchLabMachine(opts = {}) {
  let nowFn = opts.now || (() => Date.now());
  let timing = mergeTiming(opts.timing);
  const onEvent = opts.onEvent || (() => {});
  const onChange = opts.onChange || (() => {});

  /** @type {LightScene} */
  let scene = "off";
  /** @type {LightScene} */
  let targetScene = "off";
  /** Scene before a Down that may become a blinds combo. */
  /** @type {LightScene} */
  let sceneBeforeDown = "off";
  /** @type {RoomMode} */
  let roomMode = "autonomous";
  /** @type {ControlMode} */
  let mode = "light";

  let warm = 0;
  let cool = 0;
  let fadeFromWarm = 0;
  let fadeFromCool = 0;
  let fadeToWarm = 0;
  let fadeToCool = 0;
  let fadeStartAt = 0;
  let fadeDuration = 0;
  let fading = false;

  let flashUntil = 0;
  let flashPhase = 0;

  /** @type {BlindMotion} */
  let blindMotion = "idle";
  let blindPos = 50;
  let blindFrom = 50;
  let blindTo = 50;
  let blindStartAt = 0;
  let blindDuration = 0;
  let blindsIdleDeadline = null;

  /** @type {Side | null} */
  let heldSide = null;
  let heldSince = null;
  let longPressFired = false;

  /** After Down press in light mode: waiting for release / long-press / combo Up. */
  let downArmed = false;
  let downPressAt = null;
  let comboOpenUntil = null;
  let pendingOff = false;

  /** Task + Up: wait for release vs hold. */
  let taskUpPending = false;

  /** Multi-down counting (short downs in light mode). */
  let downTapCount = 0;
  let downTapWindowUntil = null;
  /** Suppress the next off/combo handling when a multi-tap already claimed the downs. */
  let multiTapClaimed = false;
  /**
   * Swallow the next release for a side that was stolen or used only as half
   * of a Down→Up combo (orphaned opposite-side / overlapping combo).
   */
  let swallowUpRelease = false;
  let swallowDownRelease = false;
  /** Down that is arming an exit combo should not auto-close until release without Up. */
  let blindsDownArmed = false;

  /** Last diagram edge highlight. */
  /** @type {{ from: string, to: string, trigger: TriggerKind, at: number, label: string } | null} */
  let lastTransition = null;
  /** Transient badge pulse. */
  /** @type {{ id: string, at: number } | null} */
  let badgePulse = null;

  /** @type {Array<{ id: number, at: number, kind: string }>} */
  let timers = [];
  let nextTimerId = 1;
  /** @type {object[]} */
  const log = [];
  const MAX_LOG = 80;

  function emit(kind, detail = {}) {
    const row = { t: nowFn(), kind, ...detail };
    log.unshift(row);
    if (log.length > MAX_LOG) log.length = MAX_LOG;
    onEvent(row);
  }

  function setTransition(from, to, trigger, label) {
    lastTransition = { from, to, trigger, at: nowFn(), label };
    emit("transition", { from, to, trigger, label });
  }

  function pulseBadge(id) {
    badgePulse = { id, at: nowFn() };
  }

  function clearTimers(kind = null) {
    if (kind == null) timers = [];
    else timers = timers.filter((tm) => tm.kind !== kind);
  }

  function schedule(kind, delayMs) {
    clearTimers(kind);
    const at = nowFn() + Math.max(0, delayMs);
    const id = nextTimerId++;
    timers.push({ id, at, kind });
    timers.sort((a, b) => a.at - b.at);
    return id;
  }

  function nextDeadline() {
    return timers.length ? timers[0].at : null;
  }

  function levelsOf(s) {
    return SCENE_LEVELS[s];
  }

  function beginFade(toScene, forceMs = null) {
    const fromScene = targetScene;
    const to = levelsOf(toScene);
    fadeFromWarm = warm;
    fadeFromCool = cool;
    fadeToWarm = to.warm;
    fadeToCool = to.cool;
    fadeStartAt = nowFn();
    fadeDuration =
      forceMs != null ? forceMs : fadeMsFor(fromScene, toScene, timing);
    fading = fadeDuration > 0 && (fadeFromWarm !== to.warm || fadeFromCool !== to.cool);
    targetScene = toScene;
    scene = toScene;
    if (!fading) {
      warm = to.warm;
      cool = to.cool;
    }
    schedule("fade", fadeDuration || 0);
  }

  function applyFadeProgress() {
    if (!fading) return;
    const t = nowFn();
    const u =
      fadeDuration <= 0 ? 1 : Math.min(1, Math.max(0, (t - fadeStartAt) / fadeDuration));
    warm = fadeFromWarm + (fadeToWarm - fadeFromWarm) * u;
    cool = fadeFromCool + (fadeToCool - fadeFromCool) * u;
    if (u >= 1) fading = false;
  }

  function startFlash() {
    flashUntil = nowFn() + timing.flashPulseMs * timing.flashCount * 2;
    flashPhase = 0;
    schedule("flash", timing.flashPulseMs);
    emit("flash", { until: flashUntil });
  }

  function flashActive() {
    return nowFn() < flashUntil;
  }

  function flashDimFactor() {
    if (!flashActive()) return 1;
    const elapsed = nowFn() - (flashUntil - timing.flashPulseMs * timing.flashCount * 2);
    const period = timing.flashPulseMs * 2;
    const phase = Math.floor(elapsed / timing.flashPulseMs) % 2;
    flashPhase = phase;
    return phase === 0 ? 0.15 : 1;
  }

  function bumpBlindsIdle() {
    if (mode !== "blinds") {
      blindsIdleDeadline = null;
      clearTimers("blinds_idle");
      return;
    }
    blindsIdleDeadline = nowFn() + timing.blindsInactivityMs;
    schedule("blinds_idle", timing.blindsInactivityMs);
  }

  function setBlindMotion(motion, toPos = null) {
    blindMotion = motion;
    if (motion === "idle") {
      clearTimers("blinds_travel");
      return;
    }
    if (motion === "auto_up" || motion === "auto_down") {
      blindFrom = blindPos;
      blindTo = motion === "auto_up" ? 100 : 0;
      const span = Math.abs(blindTo - blindFrom) / 100;
      blindDuration = Math.max(80, timing.blindsTravelMs * span);
      blindStartAt = nowFn();
      schedule("blinds_travel", blindDuration);
    } else if (motion === "jog_up" || motion === "jog_down") {
      // Continuous while held — advanced in snapshot via elapsed.
      blindFrom = blindPos;
      blindStartAt = nowFn();
      clearTimers("blinds_travel");
    }
    if (toPos != null) blindTo = toPos;
  }

  function applyBlindProgress() {
    const t = nowFn();
    if (blindMotion === "auto_up" || blindMotion === "auto_down") {
      const u =
        blindDuration <= 0
          ? 1
          : Math.min(1, Math.max(0, (t - blindStartAt) / blindDuration));
      blindPos = blindFrom + (blindTo - blindFrom) * u;
      if (u >= 1) {
        blindPos = blindTo;
        blindMotion = "idle";
      }
    } else if (blindMotion === "jog_up" || blindMotion === "jog_down") {
      const elapsed = t - blindStartAt;
      const delta = (elapsed / timing.blindsTravelMs) * 100;
      blindPos =
        blindMotion === "jog_up"
          ? Math.min(100, blindFrom + delta)
          : Math.max(0, blindFrom - delta);
      if (blindPos <= 0 || blindPos >= 100) {
        blindPos = blindPos <= 0 ? 0 : 100;
        // Keep jogging flagged until release, but position clamps.
      }
    }
  }

  function enterBlinds(reason) {
    mode = "blinds";
    downArmed = false;
    pendingOff = false;
    comboOpenUntil = null;
    blindsDownArmed = false;
    clearTimers("combo");
    clearTimers("long_press");
    taskUpPending = false;
    // Restore lighting if we had started an off-fade for the combo.
    if (reason === "combo_enter") {
      beginFade(sceneBeforeDown);
    }
    setBlindMotion("idle");
    startFlash();
    bumpBlindsIdle();
    setTransition(scene, "blinds_idle", "combo", "Down→Up enter");
    emit("mode", { mode: "blinds", reason });
    // Caller may keep Up held; that Up must not auto-open on release.
    swallowUpRelease = true;
    notify();
  }

  /**
   * End a held Down that completed a Down→Up combo and swallow its later release
   * so blinds short-Down does not start auto_down (overlapping hold).
   */
  function endDownForCombo() {
    const downHeld = heldSide === "down";
    endHold("down");
    if (downHeld) swallowDownRelease = true;
  }

  function exitBlinds(reason) {
    mode = "light";
    setBlindMotion("idle");
    blindsIdleDeadline = null;
    clearTimers("blinds_idle");
    clearTimers("blinds_travel");
    clearTimers("long_press");
    heldSide = null;
    heldSince = null;
    longPressFired = false;
    downArmed = false;
    blindsDownArmed = false;
    comboOpenUntil = null;
    taskUpPending = false;
    swallowUpRelease = reason === "combo_exit";
    startFlash();
    setTransition(
      "blinds_idle",
      scene,
      reason === "timeout" ? "timeout" : "combo",
      reason === "timeout" ? "10 s idle exit" : "Down→Up exit",
    );
    emit("mode", { mode: "light", reason });
    notify();
  }

  function goScene(to, trigger, label) {
    const from = scene;
    if (to !== "off") roomMode = "manual";
    beginFade(to);
    setTransition(from, to, trigger, label);
    notify();
  }

  function holdProgress() {
    if (heldSince == null) return null;
    return Math.min(1, Math.max(0, (nowFn() - heldSince) / timing.longPressMs));
  }

  function blindsIdleRemaining() {
    if (mode !== "blinds" || blindsIdleDeadline == null) return null;
    return Math.max(0, blindsIdleDeadline - nowFn());
  }

  function snapshot() {
    applyFadeProgress();
    applyBlindProgress();
    const dim = flashDimFactor();
    return {
      mode,
      scene,
      targetScene,
      roomMode,
      warm: warm * dim,
      cool: cool * dim,
      warmRaw: warm,
      coolRaw: cool,
      brightness: Math.max(warm, cool) * dim,
      fading,
      fadeDuration,
      fadeMs: fading ? fadeDuration : 0,
      flash: flashActive(),
      flashPhase,
      blindPos,
      blindMotion,
      blindsIdleRemainingMs: blindsIdleRemaining(),
      blindsIdleTotalMs: timing.blindsInactivityMs,
      heldSide,
      holdProgress: holdProgress(),
      taskUpPending,
      downArmed,
      comboOpen: comboOpenUntil != null && nowFn() < comboOpenUntil,
      downTapCount,
      lastTransition,
      badgePulse,
      timing: { ...timing },
      log: log.slice(),
      graph: GRAPH,
    };
  }

  function notify() {
    onChange(snapshot());
  }

  function fireLongPress() {
    if (heldSide == null || longPressFired) return;
    longPressFired = true;
    const side = heldSide;

    if (mode === "blinds") {
      // Convert pending short into jog.
      if (side === "up") {
        if (blindMotion === "auto_up" || blindMotion === "auto_down") {
          setBlindMotion("idle");
        }
        blindFrom = blindPos;
        blindStartAt = nowFn();
        setBlindMotion("jog_up");
        setTransition("blinds_idle", "jog_up", "hold", "Up hold");
        bumpBlindsIdle();
      } else {
        if (blindMotion === "auto_up" || blindMotion === "auto_down") {
          setBlindMotion("idle");
        }
        blindFrom = blindPos;
        blindStartAt = nowFn();
        setBlindMotion("jog_down");
        setTransition("blinds_idle", "jog_down", "hold", "Down hold");
        bumpBlindsIdle();
      }
      notify();
      return;
    }

    // Light mode
    if (side === "up") {
      taskUpPending = false;
      if (scene !== "full") {
        goScene("full", "hold", "Up hold → FULL");
      }
    } else if (side === "down") {
      // Long-press Down → room reset
      pendingOff = false;
      downArmed = false;
      comboOpenUntil = null;
      clearTimers("combo");
      roomMode = "autonomous";
      beginFade("off");
      pulseBadge("room_reset");
      setTransition(scene, "room_reset", "hold", "Down hold → reset");
      emit("room_reset", {});
      // Stay visually off after reset.
      scene = "off";
      targetScene = "off";
      notify();
    }
  }

  function fireComboTimeout() {
    comboOpenUntil = null;
    // Off already applied on down press; nothing else to do.
  }

  function fireBlindsIdle() {
    if (mode === "blinds") exitBlinds("timeout");
  }

  function fireBlindsTravel() {
    applyBlindProgress();
    if (blindMotion === "auto_up" || blindMotion === "auto_down") {
      blindPos = blindTo;
      blindMotion = "idle";
      bumpBlindsIdle();
      notify();
    }
  }

  function fireMultiWindow() {
    downTapWindowUntil = null;
    downTapCount = 0;
    multiTapClaimed = false;
  }

  /**
   * @param {string} kind
   */
  function handleTimer(kind) {
    switch (kind) {
      case "long_press":
        fireLongPress();
        break;
      case "combo":
        fireComboTimeout();
        break;
      case "blinds_idle":
        fireBlindsIdle();
        break;
      case "blinds_travel":
        fireBlindsTravel();
        break;
      case "multi_down":
        fireMultiWindow();
        break;
      case "fade":
        applyFadeProgress();
        notify();
        break;
      case "flash":
        if (flashActive()) schedule("flash", timing.flashPulseMs);
        notify();
        break;
      default:
        break;
    }
  }

  /**
   * Advance time and fire due timers. Pass absolute `at` (same units as `now`).
   * @param {number} [at]
   */
  function tick(at) {
    if (at != null) {
      const pinned = at;
      nowFn = () => pinned;
    }
    const t = nowFn();
    while (timers.length && timers[0].at <= t) {
      const tm = timers.shift();
      handleTimer(tm.kind);
    }
    applyFadeProgress();
    applyBlindProgress();
    notify();
  }

  function beginHold(side) {
    if (heldSide != null && heldSide !== side) {
      // Opposite side steals the hold — clear pending Up wait and swallow the
      // orphaned release so it cannot flip the scene after a deliberate steal.
      if (heldSide === "up") {
        taskUpPending = false;
        swallowUpRelease = true;
      } else {
        swallowDownRelease = true;
      }
    }
    heldSide = side;
    heldSince = nowFn();
    longPressFired = false;
    schedule("long_press", timing.longPressMs);
  }

  function endHold(side) {
    if (heldSide !== side) return false;
    const wasLong = longPressFired;
    heldSide = null;
    heldSince = null;
    clearTimers("long_press");
    longPressFired = false;
    return wasLong;
  }

  /** @param {Side} side */
  function consumeSwallow(side) {
    if (side === "up" && swallowUpRelease) {
      swallowUpRelease = false;
      return true;
    }
    if (side === "down" && swallowDownRelease) {
      swallowDownRelease = false;
      return true;
    }
    return false;
  }

  function noteDownTap() {
    const t = nowFn();
    if (downTapWindowUntil != null && t <= downTapWindowUntil) {
      downTapCount += 1;
    } else {
      downTapCount = 1;
    }
    downTapWindowUntil = t + timing.multiDownWindowMs;
    schedule("multi_down", timing.multiDownWindowMs);

    if (downTapCount === 2) {
      multiTapClaimed = true;
      pulseBadge("reserved_2x");
      setTransition(scene, "reserved_2x", "multi", "2× Down (reserved)");
      emit("reserved", { taps: 2 });
      notify();
      return true;
    }
    if (downTapCount >= 3) {
      multiTapClaimed = true;
      pulseBadge("reserved_3x");
      setTransition(scene, "reserved_3x", "multi", "3× Down (reserved)");
      emit("reserved", { taps: 3 });
      // Reset count so a 4th could start a new sequence later.
      downTapCount = 0;
      notify();
      return true;
    }
    return false;
  }

  /**
   * @param {Side} side
   * @param {number} [at]
   */
  function press(side, at) {
    if (at != null) {
      const pinned = at;
      nowFn = () => pinned;
    }
    emit("press", { side });

    // Combo: Down then Up while combo window open (light mode).
    if (
      mode === "light" &&
      side === "up" &&
      comboOpenUntil != null &&
      nowFn() < comboOpenUntil
    ) {
      clearTimers("combo");
      comboOpenUntil = null;
      pendingOff = false;
      downArmed = false;
      endDownForCombo();
      enterBlinds("combo_enter");
      beginHold("up"); // still holding Up — long-press may jog; short release swallowed
      return snapshot();
    }

    if (mode === "blinds") {
      bumpBlindsIdle();
      // Down→Up exit combo while in blinds: Down arms combo, Up exits.
      if (side === "up" && comboOpenUntil != null && nowFn() < comboOpenUntil) {
        clearTimers("combo");
        comboOpenUntil = null;
        blindsDownArmed = false;
        endDownForCombo();
        exitBlinds("combo_exit");
        beginHold("up");
        return snapshot();
      }
      if (side === "down") {
        blindsDownArmed = true;
        comboOpenUntil = nowFn() + timing.downUpComboMs;
        schedule("combo", timing.downUpComboMs);
        beginHold("down");
        notify();
        return snapshot();
      }
      // Up in blinds
      beginHold("up");
      notify();
      return snapshot();
    }

    // —— Light mode ——
    if (side === "up") {
      beginHold("up");
      if (scene === "off") {
        goScene("ambient", "pressdown", "Up → AMBIENT");
        // Long-press from off continues to FULL.
      } else if (scene === "ambient") {
        goScene("task", "pressdown", "Up → TASK");
      } else if (scene === "task") {
        // Wait for release vs hold.
        taskUpPending = true;
        emit("pending", { kind: "task_up" });
        notify();
      } else if (scene === "full") {
        goScene("task", "pressdown", "Up → TASK");
        // No further Up long-press from FULL on this hold (spec: react on
        // pressdown; holding must not bounce TASK→FULL immediately).
        longPressFired = true;
        clearTimers("long_press");
      }
      return snapshot();
    }

    // Down in light mode — always drop a pending TASK-Up wait (Down steals).
    taskUpPending = false;
    beginHold("down");
    sceneBeforeDown = targetScene;
    downArmed = true;
    downPressAt = nowFn();
    comboOpenUntil = nowFn() + timing.downUpComboMs;
    schedule("combo", timing.downUpComboMs);
    pendingOff = true;
    multiTapClaimed = false;

    // Off starts immediately (may be cancelled by Down→Up combo).
    if (scene !== "off") {
      beginFade("off");
      setTransition(sceneBeforeDown, "off", "pressdown", "Down → OFF");
    } else {
      emit("press", { side: "down", note: "already_off" });
    }
    roomMode = "manual";
    notify();
    return snapshot();
  }

  /**
   * @param {Side} side
   * @param {number} [at]
   */
  function release(side, at) {
    if (at != null) {
      const pinned = at;
      nowFn = () => pinned;
    }
    emit("release", { side });
    const swallowed = consumeSwallow(side);
    const wasLong = endHold(side);

    if (swallowed) {
      // Orphaned opposite-side or combo-completing hold — no scene/motion side effects.
      taskUpPending = false;
      if (side === "down") {
        blindsDownArmed = false;
        downArmed = false;
      }
      notify();
      return snapshot();
    }

    if (mode === "blinds") {
      bumpBlindsIdle();
      if (side === "up") {
        if (wasLong) {
          applyBlindProgress();
          setBlindMotion("idle");
          setTransition("jog_up", "blinds_idle", "release", "Up release");
        } else if (
          blindMotion === "auto_up" ||
          blindMotion === "auto_down" ||
          blindMotion === "jog_up" ||
          blindMotion === "jog_down"
        ) {
          applyBlindProgress();
          setBlindMotion("idle");
          setTransition("auto_up", "blinds_idle", "release", "Stop");
        } else if (blindPos < 100) {
          setBlindMotion("auto_up");
          setTransition("blinds_idle", "auto_up", "release", "Up short → open");
        }
      } else if (side === "down") {
        blindsDownArmed = false;
        if (wasLong) {
          applyBlindProgress();
          setBlindMotion("idle");
          setTransition("jog_down", "blinds_idle", "release", "Down release");
        } else if (
          blindMotion === "auto_up" ||
          blindMotion === "auto_down" ||
          blindMotion === "jog_up" ||
          blindMotion === "jog_down"
        ) {
          applyBlindProgress();
          setBlindMotion("idle");
          setTransition("auto_down", "blinds_idle", "release", "Stop");
        } else if (blindPos > 0) {
          // Combo window stays open so a quick Up still exits.
          setBlindMotion("auto_down");
          setTransition("blinds_idle", "auto_down", "release", "Down short → close");
        }
      }
      notify();
      return snapshot();
    }

    // Light mode release
    if (side === "up") {
      if (taskUpPending && !wasLong) {
        taskUpPending = false;
        goScene("ambient", "release", "Up short → AMBIENT");
      } else {
        taskUpPending = false;
      }
      // Long-press already moved to FULL on timer.
      notify();
      return snapshot();
    }

    if (side === "down") {
      if (wasLong) {
        // Reset already handled on long-press fire.
        pendingOff = false;
        downArmed = false;
        notify();
        return snapshot();
      }

      // Short down: count multi-tap; off already started on pressdown.
      const reserved = noteDownTap();
      if (reserved) {
        // Keep lights off (or whatever scene); reserved is a badge, not a scene change.
        // Cancel combo so a stray Up does not enter blinds after a multi-tap.
        comboOpenUntil = null;
        clearTimers("combo");
        pendingOff = false;
        downArmed = false;
      }
      // Combo window stays open until timeout unless multi-tap claimed it.
      downArmed = false;
      notify();
      return snapshot();
    }

    notify();
    return snapshot();
  }

  function setTiming(partial) {
    timing = mergeTiming({ ...timing, ...partial });
    // Refresh blinds idle deadline against new timeout if active.
    if (mode === "blinds") bumpBlindsIdle();
    notify();
  }

  function resetDefaults() {
    timing = mergeTiming();
    scene = "off";
    targetScene = "off";
    sceneBeforeDown = "off";
    roomMode = "autonomous";
    mode = "light";
    warm = cool = 0;
    fading = false;
    flashUntil = 0;
    blindMotion = "idle";
    blindPos = 50;
    blindsIdleDeadline = null;
    heldSide = null;
    heldSince = null;
    longPressFired = false;
    downArmed = false;
    comboOpenUntil = null;
    pendingOff = false;
    taskUpPending = false;
    downTapCount = 0;
    downTapWindowUntil = null;
    multiTapClaimed = false;
    swallowUpRelease = false;
    swallowDownRelease = false;
    blindsDownArmed = false;
    lastTransition = null;
    badgePulse = null;
    timers = [];
    log.length = 0;
    emit("reset_defaults", {});
    notify();
  }

  function getTiming() {
    return { ...timing };
  }

  return {
    press,
    release,
    tick,
    snapshot,
    nextDeadline,
    setTiming,
    getTiming,
    resetDefaults,
    /** Test helper: replace clock without pressing. */
    setNow(fn) {
      nowFn = fn;
    },
  };
}
