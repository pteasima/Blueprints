/**
 * Hand-written loader for HomeCore.wasm (no Emscripten JS glue).
 * Works in browsers and Node 24. Instantiates with an empty import object.
 *
 * Usage:
 *   import { loadHomeCore, graphForProfile } from "./HomeCore.mjs";
 *   const core = await loadHomeCore(bytes); // Uint8Array | ArrayBuffer
 *   const node = core.createNode({ profile: "full" });
 *   const { actions, state } = node.handle("UP_PRESS", 0);
 */

const INPUT = Object.freeze({
  UP_PRESS: 0,
  UP_RELEASE: 1,
  DOWN_PRESS: 2,
  DOWN_RELEASE: 3,
  TICK: 4,
});

const PROFILE = Object.freeze({ full: 0, lamp: 1 });

const ACTION_NAMES = Object.freeze([
  "LIGHTS_ON",
  "LIGHTS_OFF",
  "BLIND_MODE_ENTER",
  "BLIND_MODE_EXIT",
  "BLINDS_UP",
  "BLINDS_DOWN",
  "BLINDS_STOP",
  "LIGHTS_LEVEL",
  "BRIGHTNESS_MODE_ENTER",
  "BRIGHTNESS_MODE_EXIT",
  "ROOM_RESET",
  "OFF_MANUAL",
]);

const DEFAULT_CT = Object.freeze({ minMireds: 154, maxMireds: 370 });

function cstr(memory, ptr) {
  if (!ptr) return "";
  const bytes = new Uint8Array(memory.buffer, ptr);
  let end = 0;
  while (bytes[end] !== 0) end++;
  return new TextDecoder().decode(bytes.subarray(0, end));
}

function resolveBytes(source) {
  if (source instanceof Uint8Array) return source;
  if (source instanceof ArrayBuffer) return new Uint8Array(source);
  throw new TypeError("loadHomeCore expects Uint8Array or ArrayBuffer");
}

function profileCode(opts = {}) {
  const profileName = opts.profile ?? "full";
  const profile = PROFILE[profileName];
  if (profile === undefined) throw new Error(`unknown profile ${profileName}`);
  return {
    profile,
    debounce_ms: opts.debounce_ms ?? 20,
    long_press_ms: opts.long_press_ms ?? 500,
    blind_mode_idle_ms: opts.blind_mode_idle_ms ?? 10000,
    blind_travel_ms: opts.blind_travel_ms ?? 60000,
    now_ms: (opts.now_ms ?? 0) >>> 0,
  };
}

/**
 * @param {Uint8Array | ArrayBuffer} wasmBytes
 * @returns {Promise<HomeCore>}
 */
export async function loadHomeCore(wasmBytes) {
  const bytes = resolveBytes(wasmBytes);
  const result = await WebAssembly.instantiate(bytes, {});
  const exports = result.instance.exports;
  const memory = exports.memory;
  if (!memory) throw new Error("HomeCore.wasm missing exported memory");

  const actionSize = exports.home_wasm_action_sizeof() >>> 0;
  const outboxItemSize = exports.home_wasm_outbox_item_sizeof() >>> 0;

  function allocOnce(n) {
    const p = exports.home_wasm_alloc(n);
    if (!p) throw new Error(`home_wasm_alloc(${n}) failed`);
    return p;
  }

  const syncSize = exports.home_wasm_sync_sizeof() >>> 0;
  const interlockSize = exports.home_wasm_blind_interlock_sizeof() >>> 0;

  // Module-level scratch (shared, single-threaded). Not allocated per node.
  const scratch = {
    actionBuf: allocOnce(actionSize * 8),
    peekBuf: allocOnce(outboxItemSize),
    deadlineBuf: allocOnce(4),
    syncBuf: allocOnce(syncSize),
    cctWarm: allocOnce(2),
    cctCool: allocOnce(2),
    cctOn: allocOnce(4),
    cctLevel: allocOnce(1),
    cctMireds: allocOnce(2),
    interlockBuf: allocOnce(interlockSize),
  };

  /** @type {Set<{alive: boolean, destroy: () => void}>} */
  const liveWrappers = new Set();

  function refreshScratch() {
    scratch.actionBuf = allocOnce(actionSize * 8);
    scratch.peekBuf = allocOnce(outboxItemSize);
    scratch.deadlineBuf = allocOnce(4);
    scratch.syncBuf = allocOnce(syncSize);
    scratch.cctWarm = allocOnce(2);
    scratch.cctCool = allocOnce(2);
    scratch.cctOn = allocOnce(4);
    scratch.cctLevel = allocOnce(1);
    scratch.cctMireds = allocOnce(2);
    scratch.interlockBuf = allocOnce(interlockSize);
  }

  function view() {
    return new DataView(memory.buffer);
  }

  function readActions(ptr, count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = ptr + i * actionSize;
      const kind = exports.home_wasm_action_kind(a);
      out.push({
        kind,
        name: ACTION_NAMES[kind] ?? `ACTION_${kind}`,
        t_ms: exports.home_wasm_action_t_ms(a) >>> 0,
        level_pct: exports.home_wasm_action_level(a),
        warm_pct: exports.home_wasm_action_warm(a),
        cool_pct: exports.home_wasm_action_cool(a),
      });
    }
    return out;
  }

  function readOutput(outPtr) {
    return {
      light_on: !!exports.home_wasm_output_light_on(outPtr),
      level_pct: exports.home_wasm_output_level(outPtr),
      warm_pct: exports.home_wasm_output_warm(outPtr),
      cool_pct: exports.home_wasm_output_cool(outPtr),
      blind_motion: exports.home_wasm_output_blind_motion(outPtr),
      blind_pos_pct: exports.home_wasm_output_blind_pos(outPtr),
      blind_pos_estimated: !!exports.home_wasm_output_blind_estimated(outPtr),
    };
  }

  function assertAlive(wrapper, what) {
    if (!wrapper.alive) throw new Error(`${what} after destroy`);
  }

  function wrapFsm(swPtr) {
    const wrapper = {
      ptr: swPtr,
      alive: true,
      handle(input, now_ms) {
        assertAlive(wrapper, "handle");
        const code = typeof input === "string" ? INPUT[input] : input;
        if (code === undefined) throw new Error(`unknown input ${input}`);
        const n = exports.home_sw_handle(
          swPtr,
          code,
          now_ms >>> 0,
          scratch.actionBuf,
          8,
        );
        return {
          actions: readActions(scratch.actionBuf, n),
          state: cstr(memory, exports.home_sw_state_name(exports.home_sw_state(swPtr))),
          stateId: exports.home_sw_state(swPtr),
          lastTransition: exports.home_sw_last_transition(swPtr),
        };
      },
      state() {
        assertAlive(wrapper, "state");
        return cstr(memory, exports.home_sw_state_name(exports.home_sw_state(swPtr)));
      },
      nextDeadline() {
        assertAlive(wrapper, "nextDeadline");
        const has = exports.home_wasm_next_deadline(swPtr, scratch.deadlineBuf);
        if (!has) return null;
        return new DataView(memory.buffer).getUint32(scratch.deadlineBuf, true);
      },
      destroy() {
        if (!wrapper.alive) return;
        wrapper.alive = false;
        liveWrappers.delete(wrapper);
        exports.home_wasm_fsm_destroy(swPtr);
      },
    };
    liveWrappers.add(wrapper);
    return wrapper;
  }

  function wrapNode(nodePtr) {
    const wrapper = {
      ptr: nodePtr,
      alive: true,
      handle(input, now_ms) {
        assertAlive(wrapper, "handle");
        const code = typeof input === "string" ? INPUT[input] : input;
        if (code === undefined) throw new Error(`unknown input ${input}`);
        const n = exports.home_switch_node_handle(
          nodePtr,
          code,
          now_ms >>> 0,
          scratch.actionBuf,
          8,
        );
        const fsm = exports.home_switch_node_fsm(nodePtr);
        return {
          actions: readActions(scratch.actionBuf, n),
          state: cstr(memory, exports.home_sw_state_name(exports.home_sw_state(fsm))),
          stateId: exports.home_sw_state(fsm),
          lastTransition: exports.home_sw_last_transition(fsm),
          output: readOutput(exports.home_switch_node_output(nodePtr)),
        };
      },
      output() {
        assertAlive(wrapper, "output");
        return readOutput(exports.home_switch_node_output(nodePtr));
      },
      nextDeadline() {
        assertAlive(wrapper, "nextDeadline");
        const has = exports.home_wasm_node_next_deadline(
          nodePtr,
          scratch.deadlineBuf,
        );
        if (!has) return null;
        return view().getUint32(scratch.deadlineBuf, true);
      },
      dimActive() {
        assertAlive(wrapper, "dimActive");
        return !!exports.home_wasm_node_dim_active(nodePtr);
      },
      /**
       * Adopt external light/blind state without outbox echo.
       * @param {{ light?: { on: boolean, level_pct: number, warm_pct: number, cool_pct: number }, blind?: { motion: number, pos_pct: number, estimated?: boolean } }} state
       */
      sync(state, now_ms = 0) {
        assertAlive(wrapper, "sync");
        const light = state?.light;
        const blind = state?.blind;
        exports.home_wasm_sync_write(
          scratch.syncBuf,
          light ? 1 : 0,
          light?.on ? 1 : 0,
          (light?.level_pct ?? 0) & 0xff,
          (light?.warm_pct ?? 0) & 0xff,
          (light?.cool_pct ?? 0) & 0xff,
          blind ? 1 : 0,
          (blind?.motion ?? 0) | 0,
          (blind?.pos_pct ?? 0) & 0xff,
          blind?.estimated ? 1 : 0,
        );
        exports.home_switch_node_sync(nodePtr, scratch.syncBuf, now_ms >>> 0);
        return readOutput(exports.home_switch_node_output(nodePtr));
      },
      peekOutbox() {
        assertAlive(wrapper, "peekOutbox");
        const ob = exports.home_switch_node_outbox(nodePtr);
        if (!exports.home_outbox_peek(ob, scratch.peekBuf)) return null;
        return {
          seq: exports.home_wasm_outbox_item_seq(scratch.peekBuf) >>> 0,
          key: exports.home_wasm_outbox_item_key(scratch.peekBuf) >>> 0,
          is_event: !!exports.home_wasm_outbox_item_is_event(scratch.peekBuf),
          value: exports.home_wasm_outbox_item_value(scratch.peekBuf),
          t_ms: exports.home_wasm_outbox_item_t_ms(scratch.peekBuf) >>> 0,
        };
      },
      ackOutbox(seq) {
        assertAlive(wrapper, "ackOutbox");
        exports.home_outbox_ack(exports.home_switch_node_outbox(nodePtr), seq >>> 0);
      },
      destroy() {
        if (!wrapper.alive) return;
        wrapper.alive = false;
        liveWrappers.delete(wrapper);
        exports.home_wasm_node_destroy(nodePtr);
      },
    };
    liveWrappers.add(wrapper);
    return wrapper;
  }

  function channelsFromMatter(s, range = DEFAULT_CT) {
    exports.home_wasm_cct_channels_from_matter(
      s.onOff ? 1 : 0,
      s.level & 0xff,
      s.mireds & 0xffff,
      range.minMireds & 0xffff,
      range.maxMireds & 0xffff,
      scratch.cctWarm,
      scratch.cctCool,
    );
    const dv = view();
    return {
      warm: dv.getUint16(scratch.cctWarm, true) / 10,
      cool: dv.getUint16(scratch.cctCool, true) / 10,
    };
  }

  function matterFromChannels(ch, range = DEFAULT_CT) {
    exports.home_wasm_cct_matter_from_channels(
      Math.round(ch.warm * 10) & 0xffff,
      Math.round(ch.cool * 10) & 0xffff,
      range.minMireds & 0xffff,
      range.maxMireds & 0xffff,
      scratch.cctOn,
      scratch.cctLevel,
      scratch.cctMireds,
    );
    const dv = view();
    return {
      onOff: dv.getInt32(scratch.cctOn, true) !== 0,
      level: dv.getUint8(scratch.cctLevel),
      mireds: dv.getUint16(scratch.cctMireds, true),
    };
  }

  function midMireds(range = DEFAULT_CT) {
    return exports.home_wasm_cct_mid_mireds(
      range.minMireds & 0xffff,
      range.maxMireds & 0xffff,
    );
  }

  /**
   * Drive the blind motor interlock; returns physical UP/DOWN outputs.
   * @param {0|1|2} cmd STOP|UP|DOWN
   */
  function blindInterlockStep(dead_time_ms, commands) {
    exports.home_wasm_blind_interlock_init(
      scratch.interlockBuf,
      dead_time_ms >>> 0,
      0,
    );
    const out = [];
    for (const step of commands) {
      const t = step.t_ms >>> 0;
      const cmd = step.cmd | 0;
      exports.home_blind_interlock_request(scratch.interlockBuf, cmd, t);
      exports.home_blind_interlock_tick(scratch.interlockBuf, t);
      out.push({
        t_ms: t,
        up: !!exports.home_wasm_blind_interlock_up(scratch.interlockBuf),
        down: !!exports.home_wasm_blind_interlock_down(scratch.interlockBuf),
        move: !!exports.home_wasm_blind_interlock_move(scratch.interlockBuf),
        dir: !!exports.home_wasm_blind_interlock_dir(scratch.interlockBuf),
        ok: !!exports.home_wasm_blind_interlock_invariant_ok(scratch.interlockBuf),
      });
    }
    return out;
  }

  function createFsm(opts = {}) {
    const c = profileCode(opts);
    const sw = exports.home_wasm_fsm_create(
      c.profile,
      c.debounce_ms,
      c.long_press_ms,
      c.blind_mode_idle_ms,
      c.blind_travel_ms,
      c.now_ms,
    );
    if (!sw) throw new Error("home_wasm_fsm_create failed (pool full?)");
    return wrapFsm(sw);
  }

  function createNode(opts = {}) {
    const c = profileCode(opts);
    const node = exports.home_wasm_node_create(
      c.profile,
      c.debounce_ms,
      c.long_press_ms,
      c.blind_mode_idle_ms,
      c.blind_travel_ms,
      c.now_ms,
    );
    if (!node) throw new Error("home_wasm_node_create failed (pool full?)");
    return wrapNode(node);
  }

  function graph(profileName = null) {
    const profiles = [];
    const profileCount = exports.home_sw_profile_count() >>> 0;
    for (let p = 0; p < profileCount; p++) {
      profiles.push(cstr(memory, exports.home_sw_profile_name(p)));
    }

    const states = [];
    const stateCount = exports.home_sw_state_count() >>> 0;
    for (let s = 0; s < stateCount; s++) {
      states.push({
        id: s,
        name: cstr(memory, exports.home_sw_state_name(s)),
        mode: cstr(memory, exports.home_sw_state_mode(s)),
        inProfiles: profiles.filter((_, p) => exports.home_sw_state_in_profile(s, p)),
      });
    }

    const transitions = [];
    const n = exports.home_sw_transition_count() >>> 0;
    for (let i = 0; i < n; i++) {
      const from = exports.home_sw_transition_from(i);
      const to = exports.home_sw_transition_to(i);
      transitions.push({
        index: i,
        from,
        fromName: cstr(memory, exports.home_sw_state_name(from)),
        to,
        toName: cstr(memory, exports.home_sw_state_name(to)),
        trigger: cstr(memory, exports.home_sw_transition_trigger(i)),
        action: cstr(memory, exports.home_sw_transition_action(i)),
        profile: cstr(memory, exports.home_sw_transition_profile(i)),
        inProfiles: profiles.filter((_, p) => exports.home_sw_transition_in_profile(i, p)),
      });
    }

    if (profileName == null) {
      return { profiles, states, transitions };
    }
    if (PROFILE[profileName] === undefined) throw new Error(`unknown profile ${profileName}`);
    return {
      profile: profileName,
      states: states.filter((s) => s.inProfiles.includes(profileName)),
      transitions: transitions.filter((t) => t.inProfiles.includes(profileName)),
    };
  }

  /** Destroy every live wrapper, then clear C pools + bump heap and re-seed scratch. */
  function reset() {
    for (const w of [...liveWrappers]) {
      w.destroy();
    }
    liveWrappers.clear();
    exports.home_wasm_heap_reset();
    refreshScratch();
  }

  return {
    memory,
    exports,
    INPUT,
    PROFILE,
    ACTION_NAMES,
    DEFAULT_CT,
    reset,
    createFsm,
    createNode,
    graph,
    channelsFromMatter,
    matterFromChannels,
    midMireds,
    blindInterlockStep,
    /** Module imports section must be empty (asserted by tests). */
    imports: WebAssembly.Module.imports(result.module),
    module: result.module,
  };
}

/** Convenience: graph filtered to one profile (`full` | `lamp`). */
export function graphForProfile(core, profile) {
  return core.graph(profile);
}

export { INPUT, PROFILE, ACTION_NAMES };
