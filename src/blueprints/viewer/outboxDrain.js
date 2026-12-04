/**
 * Live-mode drain of the Home C-machine outbox to the Home API (PR E).
 *
 * Wasm outbox items are consumed once into a JS delivery book (acked in wasm
 * at harvest). The book collapses per target device with a generation counter;
 * the drain POSTs the latest generation and marks it delivered only if that
 * generation is still current after 2xx. Partial fan-out failures retry only
 * the devices/parts not yet acknowledged.
 *
 * Spec: Home docs/SwitchBehaviorDesign.md — Async propagation (live mode).
 */

import { RETRY_MS } from "./homeLive.js";

/** Stable outbox keys (Home core/include/home/outbox.h). */
export const OUT_KEY = Object.freeze({
  ON_OFF: 1,
  LEVEL: 2,
  WARM: 3,
  COOL: 4,
  COVER_OP: 5,
  COVER_TARGET: 6,
  COVER_CURRENT: 7,
  SW_UP: 10,
  SW_DOWN: 11,
});

/** Window Covering operational status (HOME_OUT_COVER_*). */
export const COVER_OP = Object.freeze({
  GOING_UP: 0,
  GOING_DOWN: 1,
  STOPPED: 2,
});

/**
 * @param {number} op
 * @returns {{ type: "coverOpen" | "coverClose" | "coverStop" } | null}
 */
export function coverCommandForOp(op) {
  if (op === COVER_OP.GOING_UP) return { type: "coverOpen" };
  if (op === COVER_OP.GOING_DOWN) return { type: "coverClose" };
  if (op === COVER_OP.STOPPED) return { type: "coverStop" };
  return null;
}

/**
 * Map one outbox item to Home API POSTs (or none = ack-only / discard).
 * @param {{ key: number, is_event: boolean, value: number }} item
 * @param {{ lights: string[], blinds: string[] }} targets
 * @param {{ warm_pct?: number, cool_pct?: number } | null | undefined} output
 * @returns {{ posts: { globalId: string, kind: string, body: object }[], reason: string }}
 */
export function postsForOutboxItem(item, targets, output) {
  if (!item || item.is_event) {
    return { posts: [], reason: "event" };
  }
  const lights = targets?.lights || [];
  const blinds = targets?.blinds || [];
  switch (item.key) {
    case OUT_KEY.ON_OFF: {
      const body = { type: item.value ? "on" : "off" };
      return {
        posts: lights.map((globalId) => ({ globalId, kind: "onOff", body })),
        reason: body.type,
      };
    }
    case OUT_KEY.WARM:
    case OUT_KEY.COOL: {
      const warm = item.key === OUT_KEY.WARM ? item.value : (output?.warm_pct ?? 0);
      const cool = item.key === OUT_KEY.COOL ? item.value : (output?.cool_pct ?? 0);
      const body = { type: "channels", warm, cool };
      return {
        posts: lights.map((globalId) => ({ globalId, kind: "channels", body })),
        reason: "channels",
      };
    }
    case OUT_KEY.COVER_OP: {
      const body = coverCommandForOp(item.value);
      if (!body) return { posts: [], reason: "unknown-cover-op" };
      return {
        posts: blinds.map((globalId) => ({ globalId, kind: "cover", body })),
        reason: body.type,
      };
    }
    case OUT_KEY.LEVEL:
      return { posts: [], reason: "level-ack" };
    case OUT_KEY.COVER_TARGET:
    case OUT_KEY.COVER_CURRENT:
      return { posts: [], reason: "cover-pos-ack" };
    default:
      return { posts: [], reason: "unknown-ack" };
  }
}

/**
 * JS-side delivery book: wasm items are harvested once (acked in wasm), then
 * collapsed per device with a generation counter.
 */
export function createDeliveryBook() {
  /** @type {Map<string, {
   *   gen: number,
   *   sentGen: number,
   *   parts: Map<string, { body: object, key: number, value: number, t_ms: number }>,
   *   pendingKinds: Set<string>,
   *   status: "pending" | "failed",
   *   rockerKey: string,
   *   detail: string,
   * }>} */
  const devices = new Map();
  /** @type {{ seq: number, key: number, value: number, t_ms: number, status: string, detail: string, globalId?: string, gen?: number, at: number }[]} */
  const log = [];
  let nextFakeSeq = 1;

  function pushLog(row) {
    log.unshift(row);
    if (log.length > 48) log.length = 48;
  }

  /**
   * Consume one wasm outbox item into the book (caller must already ack wasm).
   * @param {{
   *   rockerKey: string,
   *   item: { seq: number, key: number, is_event: boolean, value: number, t_ms: number },
   *   targets: { lights: string[], blinds: string[] },
   *   output?: { warm_pct?: number, cool_pct?: number } | null,
   * }} args
   */
  function ingest({ rockerKey, item, targets, output }) {
    const { posts, reason } = postsForOutboxItem(item, targets, output);
    if (!posts.length) {
      pushLog({
        seq: item.seq,
        key: item.key,
        value: item.value,
        t_ms: item.t_ms,
        status: "sent",
        detail: reason,
        at: Date.now(),
      });
      return;
    }
    for (const post of posts) {
      let row = devices.get(post.globalId);
      if (!row) {
        row = {
          gen: 0,
          sentGen: 0,
          parts: new Map(),
          pendingKinds: new Set(),
          status: "pending",
          rockerKey,
          detail: "",
        };
        devices.set(post.globalId, row);
      }
      row.gen += 1;
      row.parts.set(post.kind, {
        body: post.body,
        key: item.key,
        value: item.value,
        t_ms: item.t_ms,
      });
      row.pendingKinds.add(post.kind);
      row.status = "pending";
      row.rockerKey = rockerKey;
      row.detail = reason;
    }
  }

  /** @returns {string[]} */
  function pendingDeviceIds() {
    return [...devices.keys()].filter((id) => {
      const row = devices.get(id);
      return row && row.pendingKinds.size > 0;
    });
  }

  /** @param {string} globalId */
  function device(globalId) {
    return devices.get(globalId);
  }

  /**
   * After all pending kinds of `gen` succeeded: retire if still current.
   * @param {string} globalId
   * @param {number} gen
   * @param {string} [detail]
   */
  function markDelivered(globalId, gen, detail) {
    const row = devices.get(globalId);
    if (!row) return false;
    if (row.gen !== gen) return false; // newer generation stays pending
    for (const [kind, part] of row.parts) {
      pushLog({
        seq: nextFakeSeq++,
        key: part.key,
        value: part.value,
        t_ms: part.t_ms,
        status: "sent",
        detail: detail || kind,
        globalId,
        gen,
        at: Date.now(),
      });
    }
    row.sentGen = gen;
    row.pendingKinds.clear();
    row.parts.clear();
    row.status = "pending";
    row.detail = "";
    return true;
  }

  /**
   * @param {string} globalId
   * @param {string} err
   */
  function markFailed(globalId, err) {
    const row = devices.get(globalId);
    if (!row) return;
    row.status = "failed";
    row.detail = err;
    pushLog({
      seq: nextFakeSeq++,
      key: 0,
      value: 0,
      t_ms: 0,
      status: "failed",
      detail: err,
      globalId,
      gen: row.gen,
      at: Date.now(),
    });
  }

  /**
   * Mark one kind delivered for an in-flight gen (partial fan-out).
   * @param {string} globalId
   * @param {number} gen
   * @param {string} kind
   */
  function markKindDone(globalId, gen, kind) {
    const row = devices.get(globalId);
    if (!row || row.gen !== gen) return;
    row.pendingKinds.delete(kind);
  }

  /** Local pending means gen > sentGen (optimistic ahead of what Home has). */
  function hasUnsentLocal(globalId) {
    const row = devices.get(globalId);
    if (!row) return false;
    return row.gen > row.sentGen;
  }

  /**
   * Rows for the inspector: pending devices + recent sent/failed.
   * @param {string} [rockerKey] filter pending to this rocker when set
   */
  function snapshotRows(rockerKey) {
    const pending = [];
    for (const [globalId, row] of devices) {
      if (row.pendingKinds.size === 0) continue;
      if (rockerKey && row.rockerKey !== rockerKey) continue;
      for (const kind of row.pendingKinds) {
        const part = row.parts.get(kind);
        if (!part) continue;
        pending.push({
          seq: row.gen,
          key: part.key,
          value: part.value,
          t_ms: part.t_ms,
          status: row.status === "failed" ? "failed" : "pending",
          detail: `${kind}@${globalId}`,
          globalId,
          gen: row.gen,
        });
      }
    }
    return [
      ...pending,
      ...log.filter((r) => r.status === "sent" || r.status === "failed").slice(0, 16),
    ];
  }

  function sentGen(globalId) {
    return devices.get(globalId)?.sentGen ?? 0;
  }

  function localGen(globalId) {
    return devices.get(globalId)?.gen ?? 0;
  }

  return {
    ingest,
    pendingDeviceIds,
    device,
    markDelivered,
    markFailed,
    markKindDone,
    hasUnsentLocal,
    canApplyRemote: (gid) => !hasUnsentLocal(gid),
    snapshotRows,
    sentGen,
    localGen,
    /** @deprecated test helper */
    _devices: devices,
    _log: log,
  };
}

/**
 * Attach an async drain that POSTs the delivery book's latest generation.
 *
 * @param {object} runtime from createSwitchRuntime (needs deliveryBook)
 * @param {{
 *   home: { isLive: () => boolean, command: (gid: string, body: object) => Promise<{ ok: boolean, status?: number, error?: string }> },
 *   setTimer?: (fn: () => void, ms: number) => any,
 *   clearTimer?: (id: any) => void,
 *   onUpdate?: () => void,
 *   onDelivered?: (globalId: string, gen: number) => void,
 * }} opts
 */
export function attachOutboxDrain(runtime, opts) {
  const book = runtime.deliveryBook;
  if (!book) throw new Error("attachOutboxDrain requires runtime.deliveryBook");
  const setTimer = opts.setTimer || ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = opts.clearTimer || ((id) => clearTimeout(id));
  let busy = false;
  let attempt = 0;
  /** @type {any} */
  let retryTimer = null;
  let stopped = false;

  function clearRetry() {
    if (retryTimer != null) {
      clearTimer(retryTimer);
      retryTimer = null;
    }
  }

  function scheduleRetry() {
    clearRetry();
    if (stopped) return;
    const ms = RETRY_MS[Math.min(attempt, RETRY_MS.length - 1)];
    attempt += 1;
    retryTimer = setTimer(() => {
      retryTimer = null;
      kick();
    }, ms);
  }

  async function pump() {
    if (busy || stopped) return;
    if (!opts.home?.isLive?.()) return;
    busy = true;
    try {
      while (!stopped && opts.home.isLive()) {
        const ids = book.pendingDeviceIds();
        if (!ids.length) {
          attempt = 0;
          break;
        }
        let progressed = false;
        let needRetry = false;
        for (const globalId of ids) {
          if (stopped || !opts.home.isLive()) break;
          const row = book.device(globalId);
          if (!row || row.pendingKinds.size === 0) continue;
          const gen = row.gen;
          const kinds = [...row.pendingKinds];
          let allOk = true;
          let err = "";
          for (const kind of kinds) {
            // Skip kinds already cleared if gen bumped mid-loop.
            const current = book.device(globalId);
            if (!current || current.gen !== gen || !current.pendingKinds.has(kind)) continue;
            const part = current.parts.get(kind);
            if (!part) {
              book.markKindDone(globalId, gen, kind);
              continue;
            }
            const res = await opts.home.command(globalId, part.body);
            if (!res?.ok) {
              allOk = false;
              err = res?.error || `HTTP ${res?.status ?? 0}`;
              break;
            }
            book.markKindDone(globalId, gen, kind);
          }
          if (allOk) {
            const still = book.device(globalId);
            if (still && still.gen === gen && still.pendingKinds.size === 0) {
              book.markDelivered(globalId, gen, still.detail);
              opts.onDelivered?.(globalId, gen);
              progressed = true;
              attempt = 0;
            } else if (still && still.gen !== gen) {
              // Newer generation replaced this one; keep going.
              progressed = true;
            }
          } else {
            book.markFailed(globalId, err);
            needRetry = true;
          }
          try {
            opts.onUpdate?.();
          } catch (e) {
            console.error("outbox drain onUpdate", e);
          }
        }
        if (needRetry) {
          scheduleRetry();
          break;
        }
        if (!progressed) break;
      }
    } finally {
      busy = false;
    }
  }

  function kick() {
    if (stopped) return;
    if (!opts.home?.isLive?.()) return;
    clearRetry();
    void pump();
  }

  function stop() {
    stopped = true;
    clearRetry();
  }

  /** Allow a previously stopped drain to run again (Home mode back to live). */
  function resume() {
    stopped = false;
    kick();
  }

  return { kick, stop, resume, book };
}
