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
 * Map a press target to a wasm INPUT name.
 * @param {RockerPosition} position
 * @param {"press" | "release"} edge
 */
export function inputName(position, edge) {
  const side = position === "down" ? "DOWN" : "UP";
  return edge === "release" ? `${side}_RELEASE` : `${side}_PRESS`;
}

/**
 * Load wasm and return a runtime that owns one node per rocker.
 *
 * @param {{
 *   wasmBytes: Uint8Array | ArrayBuffer,
 *   now?: () => number,
 *   onChange?: (key: string, snapshot: object) => void,
 *   applyLights?: (lightIds: string[], on: boolean, output: object) => void,
 *   bindings?: Record<string, any>,
 * }} opts
 */
export async function createSwitchRuntime(opts) {
  if (!opts?.wasmBytes) throw new Error("createSwitchRuntime requires wasmBytes");
  const nowFn = opts.now || (() => performance.now());
  const bindings = opts.bindings || bindingsJson;
  const core = await loadHomeCore(opts.wasmBytes);
  /** @type {Map<string, { node: any, globalId: string, rocker: string, profile: string, recent: object[], lastTransitionAt: number, heldSince: number | null, heldPosition: RockerPosition | null }>} */
  const nodes = new Map();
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
      applyHandle(key, entry, entry.node.handle("TICK", at));
    }
    scheduleTick();
  }

  /**
   * Snapshot every pending outbox entry. Peek is sticky on the head, so we
   * briefly ack-walk then re-queue (offline: kept local, not dropped).
   * Cached on the entry so hold-UI refresh does not renumber every frame.
   * @param {object} entry
   */
  function refreshOutboxCache(entry) {
    const items = [];
    const drained = [];
    for (let i = 0; i < 32; i++) {
      const item = entry.node.peekOutbox();
      if (!item) break;
      items.push({ ...item });
      drained.push(item);
      entry.node.ackOutbox(item.seq);
    }
    const ob = core.exports.home_switch_node_outbox(entry.node.ptr);
    for (const item of drained) {
      if (item.is_event) {
        core.exports.home_outbox_put_event(ob, item.key, item.value, item.t_ms);
      } else {
        core.exports.home_outbox_put_state(ob, item.key, item.value, item.t_ms);
      }
    }
    entry._outbox = items;
    return items;
  }

  function snapshotOf(entry) {
    const output = entry.node.output();
    const stateName = entry._state || "LIGHT_IDLE";
    const stateId = entry._stateId ?? 0;
    const lastTransition = entry._lastTransition ?? -1;
    const t = nowFn();
    let holdProgress = null;
    let idleCountdown = null;
    if (entry.heldSince != null && /_HELD$/.test(stateName)) {
      holdProgress = Math.min(1, Math.max(0, (t - entry.heldSince) / 500));
    }
    if (stateName === "BLIND_IDLE") {
      const entered = entry._blindIdleSince ?? t;
      idleCountdown = Math.min(1, Math.max(0, (t - entered) / 10000));
    }
    const pending = entry._outbox ? entry._outbox.slice() : refreshOutboxCache(entry);
    const log = entry._outboxLog ? entry._outboxLog.slice() : [];
    // Pending rows first (status pending), then recent sent/failed for the diagram.
    const outbox = [
      ...pending.map((item) => ({ ...item, status: item.status || "pending" })),
      ...log.filter((row) => row.status === "sent" || row.status === "failed"),
    ];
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
      outbox,
      holdProgress,
      idleCountdown,
      held: entry.heldSince != null,
      heldPosition: entry.heldPosition,
      graph: core.graph(entry.profile),
    };
  }

  function rememberState(entry, result) {
    const prev = entry._state;
    entry._state = result.state;
    entry._stateId = result.stateId;
    entry._lastTransition = result.lastTransition;
    if (result.state !== prev && result.lastTransition >= 0) {
      entry.lastTransitionAt = nowFn();
    }
    if (result.state === "BLIND_IDLE" && prev !== "BLIND_IDLE") {
      entry._blindIdleSince = nowFn();
    }
    if (result.state !== "BLIND_IDLE") entry._blindIdleSince = null;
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
    const names = new Set((result.actions || []).map((a) => a.name));
    if (!names.has("LIGHTS_ON") && !names.has("LIGHTS_OFF")) return;
    const on = names.has("LIGHTS_ON") || result.output?.light_on === true;
    if (names.has("LIGHTS_OFF")) {
      opts.applyLights(targetsOf(entry.globalId, entry.rocker, bindings).lights, false, result.output);
      return;
    }
    if (names.has("LIGHTS_ON")) {
      opts.applyLights(targetsOf(entry.globalId, entry.rocker, bindings).lights, true, result.output);
    }
  }

  function applyHandle(key, entry, result) {
    rememberState(entry, result);
    recordActions(entry, result);
    applyLightEffects(entry, result);
    refreshOutboxCache(entry);
    opts.onChange?.(key, snapshotOf(entry));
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
      _state: "LIGHT_IDLE",
      _stateId: 0,
      _lastTransition: -1,
      _blindIdleSince: null,
      _outbox: [],
      _outboxLog: [],
    };
    nodes.set(key, entry);
    return entry;
  }

  /** First pending outbox head across nodes (for the live drain). */
  function peekOutboxHead() {
    for (const entry of nodes.values()) {
      if (!entry.node.alive) continue;
      const item = entry.node.peekOutbox();
      if (item) return { entry, item, key: nodeKey(entry.globalId, entry.rocker) };
    }
    return null;
  }

  /**
   * @param {string} globalId
   * @param {string} rocker
   * @param {RockerPosition} position
   * @param {number} [at]
   */
  function press(globalId, rocker, position, at = nowFn()) {
    const entry = ensureEntry(globalId, rocker, at);
    entry.heldSince = at;
    entry.heldPosition = position;
    return applyHandle(nodeKey(globalId, rocker), entry, entry.node.handle(inputName(position, "press"), at));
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
    const pos = position || entry.heldPosition || "up";
    entry.heldSince = null;
    entry.heldPosition = null;
    return applyHandle(key, entry, entry.node.handle(inputName(pos, "release"), at));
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
    bindingOf: (gid) => bindingOf(gid, bindings),
    profileOf: (gid, rocker) => profileOf(gid, rocker, bindings),
    targetsOf: (gid, rocker) => targetsOf(gid, rocker, bindings),
    ensure: ensureEntry,
    press,
    release,
    tap,
    tickDue,
    snapshot,
    peekOutboxHead,
    graph: (profile) => core.graph(profile),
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

  /** @type {{ kick: () => void, stop: () => void } | null} */
  let drain = null;

  const runtime = await createSwitchRuntime({
    wasmBytes,
    now: () => performance.now(),
    onChange: (key, snap) => {
      for (const fn of listeners) fn(key, snap);
      ctx.viewDirty = true;
      ctx.switchUi?.refresh?.(snap);
      // Live: push coalesced state to Home asynchronously (PR E).
      drain?.kick();
    },
    applyLights: (lightIds, on, output) => {
      // Optimistic local look even while live; Home WebSocket state then
      // overwrites via applyLiveDevice (SwitchBehaviorDesign async propagation).
      const level = on ? Math.min(1, Math.max(0, (output?.level_pct ?? 100) / 100)) : 0;
      const warm = (output?.warm_pct ?? 100) / 100;
      const cool = (output?.cool_pct ?? 100) / 100;
      // Both CCT channels at 100 % → bright white (~6500 K bias when cool wins).
      const kelvin = on ? Math.round(2700 + 3800 * (cool / Math.max(warm + cool, 1e-6))) : null;
      const look = on
        ? { on: true, level: level || 1, color: ctx.OFFLINE_LIGHT?.color ?? 0xfff4e5, kelvin }
        : { on: false, level: 0, color: 0x4a4a4a };
      if (on && warm >= 0.99 && cool >= 0.99) {
        // Spec: both channels 100 % — use a clear full-on white glow.
        look.color = 0xf5f7ff;
        look.level = 1;
      }
      for (const gid of lightIds) {
        const el = ctx.ifcIndex.elements[gid];
        if (el) ctx.setLightLook(el, look);
      }
    },
  });

  ctx.switchRuntime = runtime;
  ctx.switchListeners = listeners;
  window.blueprintsSwitch = runtime;

  // Same lazy chunk: focus, pointer hold, inspector diagram, live outbox drain.
  const [{ attachSwitchControls }, { attachOutboxDrain }] = await Promise.all([
    import("./switchControls.js"),
    import("./outboxDrain.js"),
  ]);
  attachSwitchControls(ctx, runtime);
  drain = attachOutboxDrain(runtime, {
    home: {
      isLive: () => ctx.home?.isLive?.() === true,
      command: (gid, body) =>
        ctx.home?.command?.(gid, body) ?? Promise.resolve({ ok: false, status: 0 }),
    },
    onUpdate: () => {
      ctx.viewDirty = true;
      ctx.switchUi?.refresh?.();
    },
  });
  ctx.switchOutboxDrain = drain;
  // If Home is already live when the chunk loads, drain any pending state.
  drain.kick();
  return runtime;
}
