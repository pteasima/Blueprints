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
/** @typedef {"light" | "blinds" | "brightness"} ControlMode */
/** @typedef {"up" | "down"} Side */
/** @typedef {"idle" | "auto_up" | "auto_down" | "jog_up" | "jog_down"} BlindMotion */
/** @typedef {"idle" | "ramp_up" | "ramp_down"} BrightMotion */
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
 * @property {number} roomResetFlashCount
 * @property {number} blindsTravelMs
 * @property {number} brightnessRampMs
 * @property {number} flashLiftPct
 * @property {number} flashOffPeakPct
 * @property {number} flashFullDipPct
 */

/** @type {Timing} */
export const DEFAULT_TIMING = Object.freeze({
  longPressMs: 500,
  downUpComboMs: 450,
  multiDownWindowMs: 400,
  blindsInactivityMs: 10000,
  fadeUpMs: 150,
  fadeDownMs: 1400,
  flashPulseMs: 110,
  /** Default relative flash pulses (mode enter/exit, off→manual). Room reset uses 2. */
  flashCount: 1,
  /** Distinct double-pulse count for long-press Down room reset → autonomous. */
  roomResetFlashCount: 2,
  blindsTravelMs: 2800,
  brightnessRampMs: 2500,
  /** Brighten this many points above the current level (ambient/task). */
  flashLiftPct: 20,
  /** Peak level when flashing from fully off. */
  flashOffPeakPct: 18,
  /** Dip below 100 when flashing at full. */
  flashFullDipPct: 18,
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
 * Compute relative flash peak levels from the current warm/cool baseline.
 * Off → subtle low peak; mid levels → lift above; full → dip below then return.
 *
 * @param {number} baseWarm
 * @param {number} baseCool
 * @param {Timing} timing
 * @returns {{ baseWarm: number, baseCool: number, peakWarm: number, peakCool: number, dip: boolean }}
 */
export function relativeFlashTargets(baseWarm, baseCool, timing = DEFAULT_TIMING) {
  const base = Math.max(baseWarm, baseCool);
  const t = mergeTiming(timing);
  if (base <= 0.5) {
    const peak = t.flashOffPeakPct;
    return {
      baseWarm: 0,
      baseCool: 0,
      peakWarm: peak,
      peakCool: peak * 0.35,
      dip: false,
    };
  }
  if (base >= 99.5) {
    const dipTo = Math.max(0, 100 - t.flashFullDipPct);
    return {
      baseWarm: 100,
      baseCool: 100,
      peakWarm: dipTo,
      peakCool: dipTo,
      dip: true,
    };
  }
  const lift = t.flashLiftPct;
  const peak = Math.min(100, base + lift);
  const scale = peak / base;
  return {
    baseWarm,
    baseCool,
    peakWarm: Math.min(100, baseWarm * scale),
    peakCool: Math.min(100, baseCool * scale),
    dip: false,
  };
}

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
    { id: "off_manual", label: "OFF MANUAL" },
    { id: "reserved_3x", label: "3× DOWN" },
  ],
  blindStates: [
    { id: "blinds_idle", label: "BLINDS IDLE" },
    { id: "auto_up", label: "AUTO UP" },
    { id: "auto_down", label: "AUTO DOWN" },
    { id: "jog_up", label: "JOG UP" },
    { id: "jog_down", label: "JOG DOWN" },
  ],
  brightnessStates: [
    { id: "brightness", label: "BRIGHTNESS" },
    { id: "bright_up", label: "+10% / RAMP" },
    { id: "bright_down", label: "−10% / RAMP" },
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
    { from: "off", to: "off_manual", trigger: "pressdown", label: "Down while off", edge: "down" },
    { from: "*", to: "room_reset", trigger: "hold", label: "Down hold · 2× flash", edge: "down" },
    { from: "*", to: "brightness", trigger: "multi", label: "2× Down", edge: "down" },
    { from: "*", to: "reserved_3x", trigger: "multi", label: "3× Down", edge: "down" },
    { from: "*", to: "blinds_idle", trigger: "combo", label: "Down→Up", edge: "combo" },
    { from: "blinds_idle", to: "auto_up", trigger: "release", label: "Up short", edge: "up" },
    { from: "blinds_idle", to: "auto_down", trigger: "release", label: "Down short", edge: "down" },
    { from: "blinds_idle", to: "jog_up", trigger: "hold", label: "Up hold", edge: "up" },
    { from: "blinds_idle", to: "jog_down", trigger: "hold", label: "Down hold", edge: "down" },
    { from: "blinds_idle", to: "*", trigger: "timeout", label: "10 s idle", edge: "timeout" },
    { from: "blinds_idle", to: "*", trigger: "combo", label: "Down→Up exit", edge: "combo" },
    { from: "brightness", to: "bright_up", trigger: "release", label: "Up ±10%/hold", edge: "up" },
    { from: "brightness", to: "bright_down", trigger: "release", label: "Down ±10%/hold", edge: "down" },
    { from: "brightness", to: "*", trigger: "timeout", label: "10 s idle", edge: "timeout" },
    { from: "brightness", to: "*", trigger: "multi", label: "2× Down exit", edge: "down" },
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
 * Nearest named scene for a free brightness percent (playground label).
 * @param {number} pct
 * @returns {LightScene}
 */
export function sceneForBrightness(pct) {
  if (pct <= 0.5) return "off";
  if (pct >= 99.5) return "full";
  if (pct < 50) return "ambient";
  return "task";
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
  /** Live clock — never permanently replaced (that froze blinds animation). */
  let clock = opts.now || (() => Date.now());
  /** One-shot override while handling an event/tick with an explicit `at`. */
  let timeOverride = null;
  let timing = mergeTiming(opts.timing);
  const onEvent = opts.onEvent || (() => {});
  const onChange = opts.onChange || (() => {});

  function nowFn() {
    return timeOverride != null ? timeOverride : clock();
  }

  /**
   * Run `fn` with optional pinned time, then restore the live clock.
   * Tests pass `at` and also mutate their harness clock; the app passes
   * `performance.now()` per event but must keep the live clock for RAF.
   * @template T
   * @param {number | null | undefined} at
   * @param {() => T} fn
   * @returns {T}
   */
  function withTime(at, fn) {
    if (at == null) return fn();
    const prev = timeOverride;
    timeOverride = at;
    try {
      return fn();
    } finally {
      timeOverride = prev;
    }
  }

  /** @type {LightScene} */
  let scene = "off";
  /** @type {LightScene} */
  let targetScene = "off";
  /** Scene before a Down that may become a blinds combo / brightness enter. */
  /** @type {LightScene} */
  let sceneBeforeDown = "off";
  let warmBeforeDown = 0;
  let coolBeforeDown = 0;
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

  /** Free brightness percent used in brightness mode (and mirrored into warm/cool). */
  let brightnessPct = 0;
  /** CCT mix used while ramping brightness (sums need not be 1). */
  let brightRatioWarm = 1;
  let brightRatioCool = 0.5;

  let flashUntil = 0;
  let flashStartAt = 0;
  let flashBaseWarm = 0;
  let flashBaseCool = 0;
  let flashPeakWarm = 0;
  let flashPeakCool = 0;
  let flashDip = false;
  let flashPhase = 0;
  /** Active pulse count for the current flash (1 = single, 2 = room-reset double). */
  let flashPulseCount = 0;

  /** @type {BlindMotion} */
  let blindMotion = "idle";
  let blindPos = 50;
  let blindFrom = 50;
  let blindTo = 50;
  let blindStartAt = 0;
  let blindDuration = 0;
  let modeIdleDeadline = null;

  /** @type {BrightMotion} */
  let brightMotion = "idle";
  let brightFrom = 0;
  let brightStartAt = 0;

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

  /** Multi-down counting (short downs in light / brightness mode). */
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
    brightnessPct = Math.max(to.warm, to.cool);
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

  /**
   * Start a relative feedback flash.
   * @param {number} [fromWarm]
   * @param {number} [fromCool]
   * @param {{ count?: number }} [opts] — pulse count (default timing.flashCount = 1)
   */
  function startFlash(fromWarm = warm, fromCool = cool, opts = {}) {
    const targets = relativeFlashTargets(fromWarm, fromCool, timing);
    flashBaseWarm = targets.baseWarm;
    flashBaseCool = targets.baseCool;
    flashPeakWarm = targets.peakWarm;
    flashPeakCool = targets.peakCool;
    flashDip = targets.dip;
    const count = Math.max(1, opts.count ?? timing.flashCount);
    flashPulseCount = count;
    const total = timing.flashPulseMs * count * 2;
    flashStartAt = nowFn();
    flashUntil = flashStartAt + total;
    flashPhase = 0;
    schedule("flash", timing.flashPulseMs);
    emit("flash", {
      until: flashUntil,
      dip: flashDip,
      count,
      peakWarm: flashPeakWarm,
      peakCool: flashPeakCool,
      baseWarm: flashBaseWarm,
      baseCool: flashBaseCool,
    });
  }

  function flashActive() {
    return nowFn() < flashUntil;
  }

  /**
   * Triangle pulse 0→1→0 across each flashPulseMs*2 period, repeated `count` times.
   * Peak means "away from baseline" (brighten, or dip when at full).
   */
  function flashEnvelope() {
    if (!flashActive()) return 0;
    const elapsed = nowFn() - flashStartAt;
    const period = timing.flashPulseMs * 2;
    const into = elapsed % period;
    const half = timing.flashPulseMs;
    flashPhase = into < half ? 0 : 1;
    if (into < half) return into / half;
    return 1 - (into - half) / half;
  }

  function flashDisplayLevels() {
    applyFadeProgress();
    if (!flashActive()) {
      return { warm, cool, factor: 1 };
    }
    const e = flashEnvelope();
    return {
      warm: flashBaseWarm + (flashPeakWarm - flashBaseWarm) * e,
      cool: flashBaseCool + (flashPeakCool - flashBaseCool) * e,
      factor: e,
    };
  }

  function bumpModeIdle() {
    if (mode !== "blinds" && mode !== "brightness") {
      modeIdleDeadline = null;
      clearTimers("mode_idle");
      clearTimers("blinds_idle");
      return;
    }
    modeIdleDeadline = nowFn() + timing.blindsInactivityMs;
    schedule("mode_idle", timing.blindsInactivityMs);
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

  function applyBrightProgress() {
    if (brightMotion !== "ramp_up" && brightMotion !== "ramp_down") return;
    const elapsed = nowFn() - brightStartAt;
    const delta = (elapsed / timing.brightnessRampMs) * 100;
    const next =
      brightMotion === "ramp_up"
        ? Math.min(100, brightFrom + delta)
        : Math.max(0, brightFrom - delta);
    setBrightnessImmediate(next);
    if (next <= 0 || next >= 100) {
      // Keep ramp flagged until release.
    }
  }

  function captureBrightRatio(w, c) {
    const m = Math.max(w, c);
    if (m <= 0.5) {
      brightRatioWarm = 1;
      brightRatioCool = 0;
      return;
    }
    brightRatioWarm = w / m;
    brightRatioCool = c / m;
  }

  function setBrightnessImmediate(pct) {
    brightnessPct = Math.max(0, Math.min(100, pct));
    if (brightnessPct <= 0) {
      warm = 0;
      cool = 0;
    } else {
      warm = brightRatioWarm * brightnessPct;
      cool = brightRatioCool * brightnessPct;
    }
    scene = sceneForBrightness(brightnessPct);
    targetScene = scene;
    fading = false;
  }

  function stepBrightness(delta) {
    setBrightnessImmediate(brightnessPct + delta);
    roomMode = "manual";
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
    brightMotion = "idle";
    // Restore lighting if we had started an off-fade for the combo.
    // Flash relative to the *restored* scene, not the mid-off-fade levels.
    let flashW = warm;
    let flashC = cool;
    if (reason === "combo_enter") {
      const restored = levelsOf(sceneBeforeDown);
      flashW = restored.warm;
      flashC = restored.cool;
      beginFade(sceneBeforeDown);
    }
    setBlindMotion("idle");
    startFlash(flashW, flashC);
    bumpModeIdle();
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
    modeIdleDeadline = null;
    clearTimers("mode_idle");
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

  function enterBrightness(reason) {
    mode = "brightness";
    downArmed = false;
    pendingOff = false;
    comboOpenUntil = null;
    // Fresh multi-tap window so exit 2× Down starts from zero.
    downTapCount = 0;
    downTapWindowUntil = null;
    multiTapClaimed = false;
    clearTimers("multi_down");
    clearTimers("combo");
    clearTimers("long_press");
    taskUpPending = false;
    setBlindMotion("idle");
    brightMotion = "idle";
    // Restore prior scene if the first Down of the double-tap started an off fade.
    if (reason === "double_down_enter") {
      warm = warmBeforeDown;
      cool = coolBeforeDown;
      fading = false;
      scene = sceneBeforeDown;
      targetScene = sceneBeforeDown;
      brightnessPct = Math.max(warm, cool);
    } else {
      brightnessPct = Math.max(warm, cool);
    }
    captureBrightRatio(warm, cool);
    roomMode = "manual";
    startFlash();
    bumpModeIdle();
    pulseBadge("brightness");
    setTransition(scene, "brightness", "multi", "2× Down → brightness");
    emit("mode", { mode: "brightness", reason, brightnessPct });
    notify();
  }

  function exitBrightness(reason) {
    mode = "light";
    brightMotion = "idle";
    modeIdleDeadline = null;
    clearTimers("mode_idle");
    clearTimers("long_press");
    heldSide = null;
    heldSince = null;
    longPressFired = false;
    downArmed = false;
    comboOpenUntil = null;
    taskUpPending = false;
    downTapCount = 0;
    startFlash();
    setTransition(
      "brightness",
      scene,
      reason === "timeout" ? "timeout" : "multi",
      reason === "timeout" ? "10 s idle exit" : "2× Down exit",
    );
    emit("mode", { mode: "light", reason, brightnessPct });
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

  function modeIdleRemaining() {
    if ((mode !== "blinds" && mode !== "brightness") || modeIdleDeadline == null) {
      return null;
    }
    return Math.max(0, modeIdleDeadline - nowFn());
  }

  function snapshot() {
    applyFadeProgress();
    applyBlindProgress();
    applyBrightProgress();
    const flashed = flashDisplayLevels();
    return {
      mode,
      scene,
      targetScene,
      roomMode,
      warm: flashed.warm,
      cool: flashed.cool,
      warmRaw: warm,
      coolRaw: cool,
      brightness: Math.max(flashed.warm, flashed.cool),
      brightnessPct,
      fading,
      fadeDuration,
      fadeMs: fading ? fadeDuration : 0,
      flash: flashActive(),
      flashPhase,
      flashEnvelope: flashActive() ? flashEnvelope() : 0,
      flashDip,
      flashPulseCount: flashActive() ? flashPulseCount : 0,
      blindPos,
      blindMotion,
      brightMotion,
      blindsIdleRemainingMs: mode === "blinds" ? modeIdleRemaining() : null,
      brightnessIdleRemainingMs: mode === "brightness" ? modeIdleRemaining() : null,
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
        bumpModeIdle();
      } else {
        if (blindMotion === "auto_up" || blindMotion === "auto_down") {
          setBlindMotion("idle");
        }
        blindFrom = blindPos;
        blindStartAt = nowFn();
        setBlindMotion("jog_down");
        setTransition("blinds_idle", "jog_down", "hold", "Down hold");
        bumpModeIdle();
      }
      notify();
      return;
    }

    if (mode === "brightness") {
      brightFrom = brightnessPct;
      brightStartAt = nowFn();
      brightMotion = side === "up" ? "ramp_up" : "ramp_down";
      setTransition(
        "brightness",
        side === "up" ? "bright_up" : "bright_down",
        "hold",
        side === "up" ? "Up hold ramp" : "Down hold ramp",
      );
      bumpModeIdle();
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
      // Long-press Down → room reset (double relative flash — distinct from single confirmations)
      pendingOff = false;
      downArmed = false;
      comboOpenUntil = null;
      clearTimers("combo");
      roomMode = "autonomous";
      beginFade("off");
      pulseBadge("room_reset");
      setTransition(scene, "room_reset", "hold", "Down hold → reset");
      emit("room_reset", {});
      // Stay visually off after reset; flash from dark so the double pulse is visible.
      scene = "off";
      targetScene = "off";
      brightnessPct = 0;
      startFlash(0, 0, { count: timing.roomResetFlashCount });
      notify();
    }
  }

  function fireComboTimeout() {
    comboOpenUntil = null;
    // Off already applied on down press; nothing else to do.
  }

  function fireModeIdle() {
    if (mode === "blinds") exitBlinds("timeout");
    else if (mode === "brightness") exitBrightness("timeout");
  }

  function fireBlindsTravel() {
    applyBlindProgress();
    if (blindMotion === "auto_up" || blindMotion === "auto_down") {
      blindPos = blindTo;
      blindMotion = "idle";
      bumpModeIdle();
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
      case "mode_idle":
        fireModeIdle();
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
    return withTime(at, () => {
      const t = nowFn();
      while (timers.length && timers[0].at <= t) {
        const tm = timers.shift();
        handleTimer(tm.kind);
      }
      applyFadeProgress();
      applyBlindProgress();
      applyBrightProgress();
      notify();
      return snapshot();
    });
  }

  function beginHold(side) {
    if (heldSide != null && heldSide !== side) {
      // Opposite side steals the hold — clear pending Up wait and swallow the
      // orphaned release so it cannot flip the scene after a deliberate steal.
      // Also stop any continuous motion the stolen side was driving.
      if (heldSide === "up") {
        taskUpPending = false;
        swallowUpRelease = true;
      } else {
        swallowDownRelease = true;
      }
      if (brightMotion !== "idle") {
        applyBrightProgress();
        brightMotion = "idle";
      }
      if (
        blindMotion === "jog_up" ||
        blindMotion === "jog_down" ||
        blindMotion === "auto_up" ||
        blindMotion === "auto_down"
      ) {
        applyBlindProgress();
        setBlindMotion("idle");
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

  /**
   * @param {"light" | "brightness"} where
   * @returns {"enter_brightness" | "exit_brightness" | "reserved_3x" | null}
   */
  function noteDownTap(where) {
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
      if (where === "brightness") return "exit_brightness";
      return "enter_brightness";
    }
    if (downTapCount >= 3) {
      multiTapClaimed = true;
      pulseBadge("reserved_3x");
      setTransition(scene, "reserved_3x", "multi", "3× Down (reserved)");
      emit("reserved", { taps: 3 });
      downTapCount = 0;
      notify();
      return "reserved_3x";
    }
    return null;
  }

  /**
   * @param {Side} side
   * @param {number} [at]
   */
  function press(side, at) {
    return withTime(at, () => {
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
        bumpModeIdle();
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

      if (mode === "brightness") {
        bumpModeIdle();
        beginHold(side);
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
      const continuingMulti =
        downTapWindowUntil != null &&
        nowFn() <= downTapWindowUntil &&
        downTapCount >= 1;
      // Keep the pre-off snapshot across the second tap of a double-Down.
      if (!continuingMulti) {
        if (fading && targetScene !== "off") {
          sceneBeforeDown = targetScene;
          warmBeforeDown = fadeToWarm;
          coolBeforeDown = fadeToCool;
        } else if (scene !== "off" || Math.max(warm, cool) > 0.5) {
          sceneBeforeDown = targetScene;
          warmBeforeDown = warm;
          coolBeforeDown = cool;
        } else {
          sceneBeforeDown = "off";
          warmBeforeDown = 0;
          coolBeforeDown = 0;
        }
      }
      downArmed = true;
      downPressAt = nowFn();
      comboOpenUntil = nowFn() + timing.downUpComboMs;
      schedule("combo", timing.downUpComboMs);
      pendingOff = true;
      multiTapClaimed = false;

      // Off starts immediately (may be cancelled by Down→Up combo / 2× Down).
      if (scene !== "off" || Math.max(warm, cool) > 0.5) {
        beginFade("off");
        setTransition(sceneBeforeDown, "off", "pressdown", "Down → OFF");
        roomMode = "manual";
      } else if (roomMode === "autonomous") {
        // Already dark + autonomous → manual-off exception with relative flash.
        roomMode = "manual";
        pulseBadge("off_manual");
        startFlash(0, 0);
        setTransition("off", "off_manual", "pressdown", "Down → OFF MANUAL");
        emit("off_manual", {});
      }
      // Already manual off: press was already emitted; may start double-down on release.
      notify();
      return snapshot();
    });
  }

  /**
   * @param {Side} side
   * @param {number} [at]
   */
  function release(side, at) {
    return withTime(at, () => {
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
        bumpModeIdle();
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

      if (mode === "brightness") {
        bumpModeIdle();
        // Always stop a ramp on any release (including short), so a prior
        // opposite-button steal cannot leave brightMotion stuck climbing.
        if (brightMotion !== "idle") applyBrightProgress();
        brightMotion = "idle";
        if (side === "up") {
          if (wasLong) {
            setTransition("bright_up", "brightness", "release", "Up release");
          } else {
            stepBrightness(10);
            setTransition("brightness", "bright_up", "release", "Up → +10%");
          }
        } else if (side === "down") {
          if (wasLong) {
            setTransition("bright_down", "brightness", "release", "Down release");
          } else {
            const multi = noteDownTap("brightness");
            if (multi === "exit_brightness") {
              // Second short Down exits; do not apply another −10%.
              comboOpenUntil = null;
              clearTimers("combo");
              pendingOff = false;
              downArmed = false;
              exitBrightness("double_down_exit");
              return snapshot();
            }
            stepBrightness(-10);
            setTransition("brightness", "bright_down", "release", "Down → −10%");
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
        const multi = noteDownTap("light");
        if (multi === "enter_brightness") {
          comboOpenUntil = null;
          clearTimers("combo");
          pendingOff = false;
          downArmed = false;
          enterBrightness("double_down_enter");
          return snapshot();
        }
        if (multi === "reserved_3x") {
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
    });
  }

  function setTiming(partial) {
    timing = mergeTiming({ ...timing, ...partial });
    // Refresh mode idle deadline against new timeout if active.
    if (mode === "blinds" || mode === "brightness") bumpModeIdle();
    notify();
  }

  function resetDefaults() {
    timing = mergeTiming();
    scene = "off";
    targetScene = "off";
    sceneBeforeDown = "off";
    warmBeforeDown = 0;
    coolBeforeDown = 0;
    roomMode = "autonomous";
    mode = "light";
    warm = cool = 0;
    brightnessPct = 0;
    fading = false;
    flashUntil = 0;
    blindMotion = "idle";
    blindPos = 50;
    brightMotion = "idle";
    modeIdleDeadline = null;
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
      clock = fn;
      timeOverride = null;
    },
  };
}
