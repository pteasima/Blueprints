/**
 * Home C switch state machine for the viewer (PR D).
 *
 * Lazy feature: loaded via import() so the wasm stays out of the start-up
 * bundle. One createNode() per rocker half; SwitchBindings.json decides the
 * profile and which lights/blinds that rocker owns (GlobalId only).
 *
 * Spec: Home docs/SwitchBehaviorDesign.md — Blueprints integration.
 */
import { loadHomeCore } from "../../../vendor/home-core/HomeCore.mjs";
import bindingsJson from "../../../vendor/home-core/SwitchBindings.json" with { type: "json" };
import { lightOnHex } from "./homeLive.js";
import { createDeliveryBook } from "./outboxDrain.js";

/** @typedef {"up" | "down"} RockerPosition */

/**
 * @param {string} globalId
 * @param {string} rocker
 */
export function nodeKey(globalId, rocker) {
  return `${globalId}\0${rocker}`;
}

/**
 * Binding row for one switch GlobalId, or null when unbound.
 * @param {string} globalId
 * @param {Record<string, any>} [bindings]
 */
export function bindingOf(globalId, bindings = bindingsJson) {
  return bindings?.[globalId] || null;
}

/**
 * Profile name for a rocker (`full` | `lamp`). Unbound rockers run `full`.
 * @param {string} globalId
 * @param {string} rocker
 * @param {Record<string, any>} [bindings]
 */
export function profileOf(globalId, rocker, bindings = bindingsJson) {
  const row = bindingOf(globalId, bindings);
  const half = row?.rockers?.[rocker];
  const name = half?.profile;
  return name === "lamp" ? "lamp" : "full";
}

/**
 * @param {string} globalId
 * @param {string} rocker
 * @param {Record<string, any>} [bindings]
 * @returns {{ lights: string[], blinds: string[] }}
 */
export function targetsOf(globalId, rocker, bindings = bindingsJson) {
  const half = bindingOf(globalId, bindings)?.rockers?.[rocker];
  return {
    lights: Array.isArray(half?.lights) ? half.lights.slice() : [],
    blinds: Array.isArray(half?.blinds) ? half.blinds.slice() : [],
  };
}

/**
 * Stable signature for a rocker's light+blind target set (multi-way peers).
 * @param {{ lights?: string[], blinds?: string[] }} targets
 */
export function targetsSignature(targets) {
  const lights = (targets?.lights || []).slice().sort();
  const blinds = (targets?.blinds || []).slice().sort();
  if (!lights.length && !blinds.length) return "";
  return `${lights.join(",")}|${blinds.join(",")}`;
}

/**
 * Invert SwitchBindings into multi-way peer groups: rockers that share the
 * same light and blind GlobalId sets. Sync uses this so a tap on one rocker
 * updates sibling FSM outputs without enqueueing outbox echoes.
 * @param {Record<string, any>} [bindings]
 * @returns {Map<string, string[]>} rockerKey → peer rockerKeys (excluding self)
 */
export function peerKeysByRocker(bindings = bindingsJson) {
  /** @type {Map<string, string[]>} */
  const groups = new Map();
  for (const [globalId, row] of Object.entries(bindings || {})) {
    for (const rocker of Object.keys(row?.rockers || {})) {
      const sig = targetsSignature(targetsOf(globalId, rocker, bindings));
      if (!sig) continue;
      const key = nodeKey(globalId, rocker);
      let list = groups.get(sig);
      if (!list) {
        list = [];
        groups.set(sig, list);
      }
      list.push(key);
    }
  }
  /** @type {Map<string, string[]>} */
  const peers = new Map();
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    for (const key of list) {
      peers.set(
        key,
        list.filter((other) => other !== key),
      );
    }
  }
  return peers;
}

/**
 * Map a press target to a wasm INPUT name.
 * @param {RockerPosition} position
 * @param {"press" | "release"} edge
 */
export function inputName(position, edge) {
  const side = position === "down" ? "DOWN" : "UP";
  return edge === "release" ? `${side}_RELEASE` : `${side}_PRESS`;
}

/**
 * Build the wasm sync payload from a node output (light + blind fields).
 * @param {object | null | undefined} output
 * @returns {{ light: object, blind: object }}
 */
export function syncStateFromOutput(output) {
  return {
    light: {
      on: Boolean(output?.light_on),
      level_pct: Number(output?.level_pct) || 0,
      warm_pct: Number(output?.warm_pct) || 0,
      cool_pct: Number(output?.cool_pct) || 0,
    },
    blind: {
      motion: Number(output?.blind_motion) || 0,
      pos_pct: Number.isFinite(Number(output?.blind_pos_pct))
        ? Number(output.blind_pos_pct)
        : 50,
      estimated: Boolean(output?.blind_pos_estimated),
    },
  };
}

/**
 * Load wasm and return a runtime that owns one node per rocker.
 *
 * @param {{
 *   wasmBytes: Uint8Array | ArrayBuffer,
 *   now?: () => number,
 *   onChange?: (key: string, snapshot: object) => void,
 *   applyLights?: (lightIds: string[], on: boolean, output: object) => void,
 *   applyBlinds?: (blindIds: string[], posPct: number, motion: number, output: object) => void,
 *   bindings?: Record<string, any>,
 * }} opts
 */
export async function createSwitchRuntime(opts) {
  if (!opts?.wasmBytes) throw new Error("createSwitchRuntime requires wasmBytes");
  const nowFn = opts.now || (() => performance.now());
  const bindings = opts.bindings || bindingsJson;
  const core = await loadHomeCore(opts.wasmBytes);
  /** @type {Map<string, { node: any, globalId: string, rocker: string, profile: string, recent: object[], lastTransitionAt: number, heldSince: number | null, heldPosition: RockerPosition | null }>} */
  /** Blinds-mode states of the playground grammar (Home core, 2027-01-01). */
  function isBlindsModeState(name) {
    return typeof name === "string" && (name === "BLINDS_IDLE" || name.startsWith("BLIND_AUTO_") || name.startsWith("BLIND_JOG_"));
  }

  const nodes = new Map();
  /**
   * core.graph(profile) rebuilds the whole state graph from wasm strings on
   * every call. The graph is static per profile, so build it once and share it.
   * @type {Map<string, object>}
   */
  const graphCache = new Map();
  function graphFor(profile) {
    const key = profile == null ? "" : String(profile);
    let g = graphCache.get(key);
    if (!g) {
      g = profile == null ? core.graph() : core.graph(profile);
      graphCache.set(key, g);
    }
    return g;
  }
  const deliveryBook = createDeliveryBook();
  const peerMap = peerKeysByRocker(bindings);
  /** Prevent sync→onChange→sync loops if a listener presses another rocker. */
  let syncingPeers = false;
  /** @type {ReturnType<typeof setTimeout> | null} */
  let tickTimer = null;
  let destroyed = false;

  function clearTick() {
    if (tickTimer != null) {
      clearTimeout(tickTimer);
      tickTimer = null;
    }
  }

  function scheduleTick() {
    clearTick();
    if (destroyed) return;
    let soonest = null;
    for (const entry of nodes.values()) {
      if (!entry.node.alive) continue;
      const d = entry.node.nextDeadline();
      if (d == null) continue;
      if (soonest == null || d < soonest) soonest = d;
    }
    if (soonest == null) return;
    const delay = Math.max(0, soonest - nowFn());
    tickTimer = setTimeout(() => {
      tickTimer = null;
      tickDue(nowFn());
    }, delay);
  }

  /** Fire TICK on every node whose deadline is due (also used by tests). */
  function tickDue(at = nowFn()) {
    for (const [key, entry] of nodes) {
      if (!entry.node.alive) continue;
      const d = entry.node.nextDeadline();
      if (d == null || d > at) continue;
      const t = clampNodeTime(entry, at);
      applyHandle(key, entry, entry.node.handle("TICK", t), { tick: true });
    }
    scheduleTick();
  }

  /**
   * Move every wasm outbox item into the JS delivery book and ack in wasm.
   * Never re-puts into wasm — that raced the live drain (review MUST-FIX #1).
   * @param {object} entry
   */
  function harvestOutbox(entry) {
    const rocker = nodeKey(entry.globalId, entry.rocker);
    const targets = targetsOf(entry.globalId, entry.rocker, bindings);
    for (let i = 0; i < 32; i++) {
      const item = entry.node.peekOutbox();
      if (!item) break;
      entry.node.ackOutbox(item.seq);
      deliveryBook.ingest({
        rockerKey: rocker,
        item,
        targets,
        output: entry.node.output(),
      });
    }
  }

  function snapshotOf(entry) {
    const output = entry.node.output();
    const stateName = entry._state || "LIGHT_OFF";
    const stateId = entry._stateId ?? 0;
    const lastTransition = entry._lastTransition ?? -1;
    const t = nowFn();
    let holdProgress = null;
    let idleCountdown = null;
    // Playground grammar: no state name ends in _HELD; a hold is in progress
    // exactly while the rocker is held (as in docs/switch-lab-machine.js).
    if (entry.heldSince != null) {
      holdProgress = Math.min(1, Math.max(0, (t - entry.heldSince) / 500));
    }
    if (isModeIdleState(stateName)) {
      const entered = entry._blindIdleSince ?? t;
      idleCountdown = Math.min(1, Math.max(0, (t - entered) / 10000));
    }
    return {
      globalId: entry.globalId,
      rocker: entry.rocker,
      profile: entry.profile,
      state: stateName,
      stateId,
      lastTransition,
      lastTransitionAt: entry.lastTransitionAt,
      output,
      recent: entry.recent.slice(),
      outbox: deliveryBook.snapshotRows(nodeKey(entry.globalId, entry.rocker)),
      holdProgress,
      idleCountdown,
      held: entry.heldSince != null,
      heldPosition: entry.heldPosition,
      graph: graphFor(entry.profile),
    };
  }

  /** Blinds and brightness modes both leave after 10 s without activity. */
  function isModeIdleState(name) {
    return isBlindsModeState(name) || name === "BRIGHTNESS" || (typeof name === "string" && name.startsWith("BRIGHT_RAMP_"));
  }

  function rememberState(entry, result) {
    const prev = entry._state;
    entry._state = result.state;
    entry._stateId = result.stateId;
    entry._lastTransition = result.lastTransition;
    if (result.state !== prev && result.lastTransition >= 0) {
      entry.lastTransitionAt = nowFn();
    }
    if (isModeIdleState(result.state) && !isModeIdleState(prev)) {
      entry._blindIdleSince = nowFn();
    }
    if (!isModeIdleState(result.state)) entry._blindIdleSince = null;
    // Resolution (Home core, 2027-01-01): while a blind moves or brightness
    // ramps, the 10 s inactivity exit keeps restarting; it starts when motion ends.
    const out = result.output;
    if (isBlindsModeState(result.state) && (Number(out?.blind_motion) || 0) !== 0) {
      entry._blindIdleSince = nowFn();
    }
    if (typeof result.state === "string" && result.state.startsWith("BRIGHT_RAMP_")) {
      entry._blindIdleSince = nowFn();
    }
  }

  /** Presses and releases inside blinds/brightness mode restart the 10 s idle exit. */
  function noteModeActivity(entry, at) {
    if (isModeIdleState(entry._state)) entry._blindIdleSince = at;
  }

  function recordActions(entry, result) {
    for (const action of result.actions || []) {
      entry.recent.unshift({
        name: action.name,
        t_ms: action.t_ms,
        at: nowFn(),
        state: result.state,
      });
    }
    if (entry.recent.length > 24) entry.recent.length = 24;
  }

  function applyLightEffects(entry, result) {
    if (!opts.applyLights) return;
    // Switch Playground grammar (Home core, 2027-01-01): the displayed level
    // moves on animation ticks (fades, relative flashes, brightness ramps), and
    // those ticks do not always carry a named light action. Apply whenever the
    // displayed channels differ from what this rocker last applied.
    const out = result.output || {};
    const key = [out.light_on ? 1 : 0, out.level_pct ?? 0, out.warm_pct ?? 0, out.cool_pct ?? 0].join("/");
    if (entry._appliedLight === key) return;
    entry._appliedLight = key;
    const on = out.light_on === true;
    opts.applyLights(targetsOf(entry.globalId, entry.rocker, bindings).lights, on, out);
  }

  function applyBlindEffects(entry, result) {
    if (!opts.applyBlinds) return;
    const blinds = targetsOf(entry.globalId, entry.rocker, bindings).blinds;
    if (!blinds.length) return;
    const output = result.output || entry.node.output();
    const pos = Number(output?.blind_pos_pct);
    const motion = Number(output?.blind_motion) || 0;
    if (!Number.isFinite(pos)) return;
    const key = `${Math.round(pos * 10)}/${motion}`;
    if (entry._appliedBlind === key) return;
    entry._appliedBlind = key;
    opts.applyBlinds(blinds, pos, motion, output);
  }

  /**
   * Push this rocker's light/blind output into multi-way siblings via wasm
   * `node.sync` (no outbox harvest — sync must not echo commands).
   * @param {string} sourceKey
   * @param {object} entry
   * @param {number} at
   */
  function syncPeersFrom(sourceKey, entry, at = nowFn()) {
    if (syncingPeers) return;
    const peers = peerMap.get(sourceKey);
    if (!peers?.length) return;
    const output = entry.node.output();
    const state = syncStateFromOutput(output);
    syncingPeers = true;
    try {
      for (const peerKey of peers) {
        const sep = peerKey.indexOf("\0");
        if (sep < 0) continue;
        const peerGid = peerKey.slice(0, sep);
        const peerRocker = peerKey.slice(sep + 1);
        const peer = ensureEntry(peerGid, peerRocker, at);
        peer.node.sync(state, at);
        // Sync cancels an in-progress A7 dim and updates output only — refresh
        // the inspector snapshot, never harvestOutbox / re-apply lights.
        opts.onChange?.(peerKey, snapshotOf(peer));
      }
    } finally {
      syncingPeers = false;
    }
  }

  /**
   * Adopt external light/blind state on every rocker that owns `globalId`
   * (live WS path). Sync is outbox-silent, so no feedback loop into Home.
   * @param {string} deviceGlobalId
   * @param {{ light?: object, blind?: object }} state
   * @param {number} [at]
   */
  function syncDeviceOwners(deviceGlobalId, state, at = nowFn()) {
    if (!deviceGlobalId || !state) return;
    if (syncingPeers) return;
    syncingPeers = true;
    try {
      for (const [gid, row] of Object.entries(bindings || {})) {
        for (const rocker of Object.keys(row?.rockers || {})) {
          const targets = targetsOf(gid, rocker, bindings);
          const ownsLight = state.light && targets.lights.includes(deviceGlobalId);
          const ownsBlind = state.blind && targets.blinds.includes(deviceGlobalId);
          if (!ownsLight && !ownsBlind) continue;
          const entry = ensureEntry(gid, rocker, at);
          const payload = {};
          if (ownsLight) payload.light = state.light;
          if (ownsBlind) payload.blind = state.blind;
          entry.node.sync(payload, at);
          opts.onChange?.(nodeKey(gid, rocker), snapshotOf(entry));
        }
      }
    } finally {
      syncingPeers = false;
    }
  }

  /**
   * Signature of what listeners can observe: state, last transition and the
   * output rounded to whole percent. Animation ticks (20 ms) that leave all of
   * these unchanged do not need peer sync or an inspector refresh.
   */
  function notifySignature(entry, result) {
    const out = result.output || entry.node.output() || {};
    const r = (v) => Math.round(Number(v) || 0);
    const pos = Number(out.blind_pos_pct);
    return [
      result.state,
      result.lastTransition,
      out.light_on ? 1 : 0,
      r(out.level_pct),
      r(out.warm_pct),
      r(out.cool_pct),
      Number(out.blind_motion) || 0,
      Number.isFinite(pos) ? Math.round(pos) : 50,
      out.blind_pos_estimated ? 1 : 0,
    ].join("/");
  }

  function applyHandle(key, entry, result, { tick = false } = {}) {
    rememberState(entry, result);
    recordActions(entry, result);
    applyLightEffects(entry, result);
    applyBlindEffects(entry, result);
    harvestOutbox(entry);
    const sig = notifySignature(entry, result);
    const quietTick =
      tick && !(result.actions || []).length && entry._notifySig === sig;
    entry._notifySig = sig;
    if (!quietTick) {
      // Multi-way: siblings adopt this output without echoing outbox posts.
      // Sync when peers exist — covers ON/OFF, fades, brightness ramps and
      // blind travel that update output without a named action. Quiet 20 ms
      // animation ticks skip it: 3 peers + self meant ~200 onChange calls/s,
      // each rebuilding the inspector (Down→Up combos slipped past 450 ms).
      if (peerMap.has(key)) syncPeersFrom(key, entry, nowFn());
      opts.onChange?.(key, snapshotOf(entry));
    }
    scheduleTick();
    return result;
  }

  function ensureEntry(globalId, rocker, at = nowFn()) {
    const key = nodeKey(globalId, rocker);
    let entry = nodes.get(key);
    if (entry) return entry;
    const profile = profileOf(globalId, rocker, bindings);
    const node = core.createNode({ profile, now_ms: at });
    entry = {
      node,
      globalId,
      rocker,
      profile,
      recent: [],
      lastTransitionAt: 0,
      heldSince: null,
      heldPosition: null,
      _state: "LIGHT_OFF",
      _stateId: 0,
      _lastTransition: -1,
      _blindIdleSince: null,
    };
    nodes.set(key, entry);
    return entry;
  }

  /**
   * @param {string} globalId
   * @param {string} rocker
   * @param {RockerPosition} position
   * @param {number} [at]
   */
  function clampNodeTime(entry, at) {
    const t = Number.isFinite(at) ? at : nowFn();
    const clamped = entry._lastAt != null && t < entry._lastAt ? entry._lastAt : t;
    entry._lastAt = clamped;
    return clamped;
  }

  function press(globalId, rocker, position, at = nowFn()) {
    const entry = ensureEntry(globalId, rocker, at);
    const t = clampNodeTime(entry, at);
    entry.heldSince = t;
    entry.heldPosition = position;
    noteModeActivity(entry, t);
    return applyHandle(nodeKey(globalId, rocker), entry, entry.node.handle(inputName(position, "press"), t));
  }

  /**
   * @param {string} globalId
   * @param {string} rocker
   * @param {RockerPosition} [position]
   * @param {number} [at]
   */
  function release(globalId, rocker, position, at = nowFn()) {
    const key = nodeKey(globalId, rocker);
    const entry = nodes.get(key);
    if (!entry) return null;
    const t = clampNodeTime(entry, at);
    const pos = position || entry.heldPosition || "up";
    entry.heldSince = null;
    entry.heldPosition = null;
    const result = applyHandle(key, entry, entry.node.handle(inputName(pos, "release"), t));
    // The release itself may have entered the mode or acted inside it.
    if (isModeIdleState(entry._state)) {
      entry._blindIdleSince = t;
    }
    return result;
  }

  /** Press then release in one go (inspector tap / walk pick). */
  function tap(globalId, rocker, position, at = nowFn()) {
    press(globalId, rocker, position, at);
    return release(globalId, rocker, position, at + 1);
  }

  function snapshot(globalId, rocker) {
    const entry = ensureEntry(globalId, rocker);
    return snapshotOf(entry);
  }

  function destroy() {
    destroyed = true;
    clearTick();
    for (const entry of nodes.values()) entry.node.destroy();
    nodes.clear();
    core.reset();
  }

  return {
    core,
    bindings,
    deliveryBook,
    peerMap,
    bindingOf: (gid) => bindingOf(gid, bindings),
    profileOf: (gid, rocker) => profileOf(gid, rocker, bindings),
    targetsOf: (gid, rocker) => targetsOf(gid, rocker, bindings),
    ensure: ensureEntry,
    press,
    release,
    tap,
    tickDue,
    isAnimating() {
      const now = nowFn();
      for (const entry of nodes.values()) {
        if (!entry.node.alive) continue;
        const out = entry.node.output();
        if (Number(out?.blind_motion) !== 0) return true;
        const d = entry.node.nextDeadline();
        if (d != null && d - now <= 60) return true;
      }
      return false;
    },
    snapshot,
    harvestOutbox,
    syncPeersFrom,
    syncDeviceOwners,
    graph: (profile) => graphFor(profile),
    nodeKey,
    destroy,
    get size() {
      return nodes.size;
    },
  };
}

/**
 * Mount the runtime onto the viewer session (`ctx`) and wire controls.
 * @param {object} ctx
 */
export async function mountSwitchMachine(ctx) {
  const listeners = new Set();
  // Binary loader (build.mjs) turns this into a Uint8Array in the lazy chunk.
  const wasmMod = await import("../../../vendor/home-core/HomeCore.wasm");
  const wasmBytes = wasmMod.default ?? wasmMod;

  /** @type {{ kick: () => void, stop: () => void, resume: () => void } | null} */
  let drain = null;
  ctx.switchOutboxDrain?.stop?.();

  const runtime = await createSwitchRuntime({
    wasmBytes,
    now: () => performance.now(),
    onChange: (key, snap) => {
      for (const fn of listeners) fn(key, snap);
      ctx.switchUi?.refresh?.(snap);
      // Live: push coalesced state to Home asynchronously (PR E).
      drain?.kick();
    },
    applyLights: (lightIds, on, output) => {
      // Optimistic local look even while live; Home WebSocket state then
      // overwrites via applyLiveDevice once sentGen catches local gen (NICE 3).
      const level = on ? Math.min(1, Math.max(0, (output?.level_pct ?? 100) / 100)) : 0;
      const warm = (output?.warm_pct ?? 100) / 100;
      const cool = (output?.cool_pct ?? 100) / 100;
      // CCT mix → kelvin; channel ratio holds while A7 dims absolute PWM.
      const kelvin = on ? Math.round(2700 + 3800 * (cool / Math.max(warm + cool, 1e-6))) : null;
      const look = on
        ? { on: true, level: level > 0 ? level : 1, color: ctx.OFFLINE_LIGHT?.color ?? 0xfff4e5, kelvin }
        : { on: false, level: 0, color: 0x4a4a4a };
      if (on && level >= 0.99 && warm >= 0.99 && cool >= 0.99) {
        // Spec: both channels 100 % at full level — clear full-on white glow.
        look.color = 0xf5f7ff;
        look.level = 1;
      } else if (on && kelvin != null) {
        look.color = lightOnHex(kelvin);
      }
      for (const gid of lightIds) {
        const el = ctx.ifcIndex.elements[gid];
        if (el) ctx.setLightLook(el, look);
      }
    },
    applyBlinds: (blindIds, posPct, motion) => {
      // Same optimistic path as lights; live WindowCovering state applies
      // once canApplyRemote allows it (homeInteractions.applyLiveDevice).
      // blinds.js calls onFrame() (setting ctx.viewDirty) only when a cloth
      // actually updates visually, respecting its slow-GPU paceTimer. Setting
      // ctx.viewDirty here on every 20 ms wasm tick bypassed paceTimer and
      // saturated SwiftShader with back-to-back renders.
      ctx.blinds?.setActuators?.(blindIds, posPct, motion, (gid) => ctx.ifcIndex.elements[gid]?.id);
    },
  });

  // Do not publish ctx.switchRuntime until the mount queue is flushed —
  // otherwise a press during the dynamic-import await runs before queued ones
  // (review MUST-FIX: B-before-A).
  ctx.switchPressReady = false;
  ctx.switchListeners = listeners;

  // Same lazy chunk: focus, pointer hold, inspector diagram, live outbox drain.
  const [{ attachSwitchControls }, { attachOutboxDrain }] = await Promise.all([
    import("./switchControls.js"),
    import("./outboxDrain.js"),
  ]);

  // Flush presses that arrived while wasm/chunk was loading (FIFO). Keep
  // switchPressReady false so a press during flush/attach still enqueues;
  // drain until empty, attach controls, then publish runtime. Residual
  // flush covers the window between the empty check and ready=true.
  while ((ctx.pendingSwitchPresses || []).length) {
    flushPendingSwitchPresses(ctx, runtime);
  }
  attachSwitchControls(ctx, runtime);
  ctx.switchRuntime = runtime;
  ctx.switchPressReady = true;
  window.blueprintsSwitch = runtime;
  if ((ctx.pendingSwitchPresses || []).length) {
    flushPendingSwitchPresses(ctx, runtime);
  }

  drain = attachOutboxDrain(runtime, {
    home: {
      isLive: () => ctx.home?.isLive?.() === true && ctx.homeMode !== "off",
      command: (gid, body) =>
        ctx.home?.command?.(gid, body) ?? Promise.resolve({ ok: false, status: 0 }),
    },
    onUpdate: () => {
      ctx.viewDirty = true;
      ctx.switchUi?.refresh?.();
    },
  });
  ctx.switchOutboxDrain = drain;
  const prevDestroy = runtime.destroy;
  runtime.destroy = () => {
    drain?.stop();
    if (ctx.switchOutboxDrain === drain) ctx.switchOutboxDrain = null;
    ctx.switchPressReady = false;
    prevDestroy();
  };
  // If Home is already live when the chunk loads, drain any pending state.
  if (ctx.home?.isLive?.()) drain.kick();
  return runtime;
}

/**
 * Replay queued rocker presses in order, then clear the queue.
 * Exported for tests (mount-window ordering).
 * @param {object} ctx
 * @param {{ tap: (gid: string, rocker: string, position: string) => unknown }} runtime
 * @returns {object[]} the presses that were flushed (in order)
 */
export function flushPendingSwitchPresses(ctx, runtime) {
  const queued = ctx.pendingSwitchPresses || [];
  ctx.pendingSwitchPresses = [];
  const flushed = [];
  for (const p of queued) {
    if (!p?.element?.globalId || !p.target) continue;
    runtime.tap(p.element.globalId, p.target.rocker, p.target.position);
    flushed.push(p);
  }
  return flushed;
}
