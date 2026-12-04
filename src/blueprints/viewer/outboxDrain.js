/**
 * Live-mode drain of the Home C-machine outbox to the Home API (PR E).
 *
 * Spec: Home docs/SwitchBehaviorDesign.md — Async propagation (live mode).
 * State keys only → POST /devices/{globalId}/commands; ack after 2xx; retry
 * with the same backoff as the Home client. GS events are retired locally
 * (no /simulate/.../press), so the server rule does not act twice.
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
 * Map one outbox item to Home API POSTs (or ack-only).
 * Light OnOff / channels go to every bound light; CoverOp to every bound blind.
 * Level / CoverTarget / CoverCurrent / GS events: no Home command in this PR —
 * ack-only so they do not block the queue head.
 *
 * @param {{ seq: number, key: number, is_event: boolean, value: number, t_ms: number }} item
 * @param {{ lights: string[], blinds: string[] }} targets
 * @param {{ warm_pct?: number, cool_pct?: number } | null | undefined} output
 * @returns {{ posts: { globalId: string, body: object }[], reason: string }}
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
        posts: lights.map((globalId) => ({ globalId, body })),
        reason: body.type,
      };
    }
    case OUT_KEY.WARM:
    case OUT_KEY.COOL: {
      const warm = item.key === OUT_KEY.WARM ? item.value : (output?.warm_pct ?? 0);
      const cool = item.key === OUT_KEY.COOL ? item.value : (output?.cool_pct ?? 0);
      const body = { type: "channels", warm, cool };
      return {
        posts: lights.map((globalId) => ({ globalId, body })),
        reason: "channels",
      };
    }
    case OUT_KEY.COVER_OP: {
      const body = coverCommandForOp(item.value);
      if (!body) return { posts: [], reason: "unknown-cover-op" };
      return {
        posts: blinds.map((globalId) => ({ globalId, body })),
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
 * Attach an async outbox drain to a switch runtime.
 *
 * @param {object} runtime from createSwitchRuntime
 * @param {{
 *   home: { isLive: () => boolean, command: (gid: string, body: object) => Promise<{ ok: boolean, status?: number, error?: string }> },
 *   bindings?: Record<string, any>,
 *   setTimer?: (fn: () => void, ms: number) => any,
 *   clearTimer?: (id: any) => void,
 *   onUpdate?: () => void,
 * }} opts
 */
export function attachOutboxDrain(runtime, opts) {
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

  /**
   * @param {object} entry
   * @param {object} item
   * @param {"sent" | "failed" | "pending"} status
   * @param {string} [detail]
   */
  function record(entry, item, status, detail) {
    if (!entry._outboxLog) entry._outboxLog = [];
    entry._outboxLog.unshift({
      seq: item.seq,
      key: item.key,
      is_event: Boolean(item.is_event),
      value: item.value,
      t_ms: item.t_ms,
      status,
      detail: detail || "",
      at: Date.now(),
    });
    if (entry._outboxLog.length > 32) entry._outboxLog.length = 32;
  }

  async function pump() {
    if (busy || stopped) return;
    if (!opts.home?.isLive?.()) return;
    busy = true;
    try {
      while (!stopped && opts.home.isLive()) {
        const head = runtime.peekOutboxHead?.();
        if (!head) {
          attempt = 0;
          break;
        }
        const { entry, item } = head;
        const targets = runtime.targetsOf(entry.globalId, entry.rocker);
        const output = entry.node.output();
        const { posts, reason } = postsForOutboxItem(item, targets, output);

        let ok = true;
        let err = "";
        for (const post of posts) {
          const res = await opts.home.command(post.globalId, post.body);
          if (!res?.ok) {
            ok = false;
            err = res?.error || `HTTP ${res?.status ?? 0}`;
            break;
          }
        }

        if (ok) {
          entry.node.ackOutbox(item.seq);
          entry._outbox = null;
          record(entry, item, "sent", reason);
          attempt = 0;
          try {
            opts.onUpdate?.();
          } catch (e) {
            console.error("outbox drain onUpdate", e);
          }
        } else {
          record(entry, item, "failed", err || reason);
          try {
            opts.onUpdate?.();
          } catch (e) {
            console.error("outbox drain onUpdate", e);
          }
          scheduleRetry();
          break;
        }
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

  return { kick, stop, record };
}
