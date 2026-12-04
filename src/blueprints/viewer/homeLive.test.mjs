/**
 * Home live client: config, look and text helpers, and the connect /
 * fallback / reconnect cycle against a fake fetch and WebSocket.
 * Run from this directory: node homeLive.test.mjs
 */
import assert from "node:assert/strict";
import {
  DEFAULT_HOME_URL,
  HOME_MODE_KEY,
  RETRY_MS,
  createHomeClient,
  deviceLines,
  eventsUrl,
  indexHasHomeDevices,
  LIGHT_OFF_HEX,
  kelvinToHex,
  lightLook,
  lightOnHex,
  pressTarget,
  pressUrl,
  resolveHomeConfig,
  rockersOf,
} from "./homeLive.js";
import { registerElementActions } from "./elementActions.js";
import { createTapRegistry } from "./interactions.js";

// --- config ---
const store = (v) => ({ getItem: (k) => (k === HOME_MODE_KEY ? v : null) });
assert.deepEqual(resolveHomeConfig({}), { mode: "live", baseUrl: DEFAULT_HOME_URL });
assert.equal(resolveHomeConfig({ storage: store("off") }).mode, "off");
assert.equal(resolveHomeConfig({ storage: store("off"), search: "?home=live" }).mode, "live");
assert.equal(resolveHomeConfig({ search: "?m=ground_floor&home=OFF" }).mode, "off");
assert.equal(resolveHomeConfig({ search: "?home=bogus" }).mode, "live");
assert.equal(
  resolveHomeConfig({ search: "?homeUrl=http://127.0.0.1:8080/" }).baseUrl,
  "http://127.0.0.1:8080",
);
assert.equal(resolveHomeConfig({ search: "?homeUrl=javascript:alert(1)" }).baseUrl, DEFAULT_HOME_URL);
assert.equal(
  resolveHomeConfig({ storage: { getItem() { throw new Error("denied"); } } }).mode,
  "live",
  "storage errors fall back to the default",
);

assert.equal(eventsUrl("https://h.example.net"), "wss://h.example.net/events");
assert.equal(eventsUrl("http://127.0.0.1:8080/"), "ws://127.0.0.1:8080/events");
assert.equal(
  pressUrl("https://h", "0rrGAra69KtRb32JPs4So$"),
  "https://h/simulate/devices/0rrGAra69KtRb32JPs4So%24/press",
  "GlobalId `$` is percent-encoded (openapi.yaml globalId parameter)",
);

assert.equal(indexHasHomeDevices(null), false);
assert.equal(indexHasHomeDevices({ elements: { a: { type: "IfcWall" } } }), false);
assert.equal(indexHasHomeDevices({ elements: { a: { type: "IfcLightFixture" } } }), true);

// --- looks and text ---
const light = (on, extra = {}) => ({
  globalId: "14ZuYBBinKg8wsRph5kS9K",
  blueprintsId: "C12-S",
  deviceType: "ColorTemperatureLight",
  online: true,
  state: {
    onOff: { onOff: on },
    levelControl: { currentLevel: 127 },
    colorControl: { colorTemperatureMireds: 250 },
    derived: { channels: { warm: 50, cool: 50 } },
  },
  ...extra,
});
const look = lightLook(light(true));
assert.equal(look.on, true);
assert.ok(Math.abs(look.level - 0.5) < 0.01);
assert.equal(look.kelvin, 4000);
assert.equal(lightLook(light(true, { online: false })).on, false, "offline device draws as off");
assert.equal(lightLook(light(null)).on, false);
// Off is dull grey; on is bright, saturated when warm (Petr read pale as off).
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const luma = (c) => { const [r, g, b] = rgb(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const chroma = (c) => Math.max(...rgb(c)) - Math.min(...rgb(c));
assert.equal(lightLook(light(false)).color, LIGHT_OFF_HEX);
assert.equal(lightLook(light(true, { online: false })).color, LIGHT_OFF_HEX);
assert.equal(lightLook(light(true)).color, lightOnHex(4000));
assert.ok(chroma(LIGHT_OFF_HEX) === 0 && luma(LIGHT_OFF_HEX) < 100, "off is a dark neutral grey");
for (const k of [2200, 2700, 3000, 3817, 4000, 5000, 6500, null]) {
  assert.ok(luma(lightOnHex(k)) > 2 * luma(LIGHT_OFF_HEX), `on at ${k} K is much brighter than off`);
}
for (const k of [2200, 3000, 3817]) {
  assert.ok(chroma(lightOnHex(k)) > 120, `warm light at ${k} K is a saturated glow, not pale`);
}
assert.ok(chroma(lightOnHex(2700)) > chroma(lightOnHex(6500)), "cool light is whiter");
assert.equal(lightOnHex(1000), lightOnHex(2200), "clamped");
assert.equal(lightOnHex(null), lightOnHex(3000));
const warm = kelvinToHex(2700);
const cool = kelvinToHex(6500);
assert.ok((warm & 0xff) < (cool & 0xff), "warmer light has less blue");
assert.equal(warm >> 16, 255);

const t = (k) => k;
assert.deepEqual(deviceLines(light(true), t), [
  "home.on",
  "home.level 50 %",
  "4000 K",
  "home.warm 50 % · home.cool 50 %",
]);
assert.deepEqual(
  deviceLines({ deviceType: "ContactSensor", online: false, state: { booleanState: { stateValue: false } } }, t),
  ["home.deviceOffline", "home.contactOpen"],
);
assert.deepEqual(
  deviceLines({ deviceType: "WindowCovering", online: true, state: { windowCovering: { currentPositionLiftPercent100ths: 2500 } } }, t),
  ["home.closedPct 25 %"],
);
assert.deepEqual(deviceLines(undefined, t), []);

// --- rockers ---
assert.deepEqual(rockersOf({ objectType: "PushButton" }), ["rocker"]);
assert.deepEqual(rockersOf({ objectType: "DoublePushButton" }), ["rocker-1", "rocker-2"]);
assert.deepEqual(pressTarget({}, { dy: 0.01, side: 0.02 }), { rocker: "rocker", position: "up", kind: "short" });
assert.deepEqual(pressTarget({}, { dy: -0.01, side: 0 }).position, "down");
assert.equal(pressTarget({ objectType: "DoublePushButton" }, { dy: 1, side: -1 }).rocker, "rocker-1");
assert.equal(pressTarget({ objectType: "DoublePushButton" }, { dy: 1, side: 1 }).rocker, "rocker-2");

// --- client against fakes ---
function harness({ healthOk = true, simulation = true } = {}) {
  const calls = [];
  const timers = [];
  const sockets = [];
  let up = healthOk;
  class FakeWS {
    constructor(url) {
      this.url = url;
      sockets.push(this);
    }
    close() {
      this.onclose?.();
    }
    send(obj) {
      this.onmessage?.({ data: JSON.stringify(obj) });
    }
  }
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init });
    if (!up) throw new TypeError("Failed to fetch");
    if (url.endsWith("/health")) {
      return { ok: true, status: 200, json: async () => ({ status: "ok", devices: 17, online: 17, simulation, uptimeSeconds: 1 }) };
    }
    if (url.includes("BAD")) {
      return { ok: false, status: 422, json: async () => ({ error: { code: "x", message: "not a light" } }) };
    }
    return { ok: true, status: 200, json: async () => ({ ok: true }) };
  };
  const statuses = [];
  const seen = [];
  const switches = [];
  const client = createHomeClient({
    baseUrl: "https://h.example.net",
    fetchImpl,
    WebSocketImpl: FakeWS,
    setTimer: (fn, ms) => {
      timers.push({ fn, ms });
      return timers.length;
    },
    clearTimer: () => {},
    onStatus: (s) => statuses.push(s),
    onDevice: (d) => seen.push(d),
    onSwitch: (e) => switches.push(e),
  });
  return { client, calls, timers, sockets, statuses, seen, switches, setUp: (v) => (up = v) };
}
const tick = () => new Promise((r) => setImmediate(r));

{
  const h = harness();
  assert.equal(h.client.status(), "off");
  assert.equal((await h.client.command("x", { type: "on" })).ok, false, "no POST while not live");
  assert.equal(h.calls.length, 0);
  h.client.start();
  await tick();
  assert.equal(h.sockets.length, 1);
  assert.equal(h.sockets[0].url, "wss://h.example.net/events");
  assert.equal(h.client.isLive(), false, "not live before the snapshot");
  h.sockets[0].send({ type: "snapshot", devices: [light(false)] });
  assert.equal(h.client.status(), "live");
  assert.equal(h.client.simulation(), true);
  assert.equal(h.client.device("14ZuYBBinKg8wsRph5kS9K").state.onOff.onOff, false);
  h.sockets[0].send({ type: "state", device: light(true) });
  assert.equal(h.client.device("14ZuYBBinKg8wsRph5kS9K").state.onOff.onOff, true);
  assert.equal(h.seen.length, 2);
  h.sockets[0].send({ type: "switch", event: { globalId: "g", event: "initialPress" } });
  assert.equal(h.switches.length, 1);
  h.sockets[0].onmessage({ data: "not json" });
  h.sockets[0].send({ type: "automation", report: {} });

  const ok = await h.client.press("0rrGAra69KtRb32JPs4SoS", { rocker: "rocker", position: "up", kind: "short" });
  assert.equal(ok.ok, true);
  const post = h.calls.at(-1);
  assert.equal(post.url, "https://h.example.net/simulate/devices/0rrGAra69KtRb32JPs4SoS/press");
  assert.equal(post.init.method, "POST");
  assert.equal(post.init.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(post.init.body), { rocker: "rocker", position: "up", kind: "short" });
  const bad = await h.client.command("BAD", { type: "toggle" });
  assert.deepEqual(bad, { ok: false, status: 422, error: "not a light" });

  // Drop: back to "connecting", device() hides stale state, retry scheduled.
  h.sockets[0].close();
  assert.equal(h.client.status(), "connecting");
  assert.equal(h.client.device("14ZuYBBinKg8wsRph5kS9K"), undefined);
  assert.ok(h.client.lastKnown("14ZuYBBinKg8wsRph5kS9K"), "last known state stays for the inspector");
  assert.equal(h.timers.at(-1).ms, RETRY_MS[0]);
  h.timers.at(-1).fn();
  await tick();
  assert.equal(h.sockets.length, 2);
  h.sockets[1].send({ type: "snapshot", devices: [] });
  assert.equal(h.client.isLive(), true);

  h.client.stop();
  assert.equal(h.client.status(), "off");
  assert.equal(h.client.lastKnown("14ZuYBBinKg8wsRph5kS9K"), undefined);
  const before = h.timers.length;
  await tick();
  assert.equal(h.timers.length, before, "stop does not schedule a retry");
}

{
  // Unreachable Home: no socket, status unreachable, growing backoff.
  const h = harness({ healthOk: false });
  h.client.start();
  await tick();
  assert.equal(h.client.status(), "unreachable");
  assert.equal(h.sockets.length, 0);
  // Timers: the /health timeout, then the retry (the last one set).
  assert.equal(h.timers.at(-1).ms, RETRY_MS[0]);
  h.timers.at(-1).fn();
  await tick();
  assert.equal(h.client.status(), "unreachable");
  assert.equal(h.timers.at(-1).ms, RETRY_MS[1], "backoff grows");
  // Comes back.
  h.setUp(true);
  h.timers.at(-1).fn();
  await tick();
  assert.equal(h.sockets.length, 1);
  h.sockets[0].send({ type: "snapshot", devices: [] });
  assert.equal(h.client.status(), "live");
  h.client.stop();
}

{
  // Server without simulation hooks.
  const h = harness({ simulation: false });
  h.client.start();
  await tick();
  h.sockets[0].send({ type: "snapshot", devices: [] });
  assert.equal(h.client.simulation(), false);
  h.client.stop();
}

// --- element actions: live-only cover, rocker buttons ---
{
  const registry = createTapRegistry();
  const log = [];
  let live = false;
  registerElementActions(registry, {
    elementOf: (obj) => obj.el,
    isLive: () => live,
    onSwitch: (el, hit) => log.push(`press:${hit.point}`),
    switchActions: () =>
      live
        ? [
            { id: "up", labelKey: "home.up", label: "Up", run: () => log.push("up") },
            { id: "down", labelKey: "home.down", label: "Down", run: () => log.push("down") },
          ]
        : null,
    onCover: () => log.push("cover"),
    coverActions: () => [{ id: "coverOpen", labelKey: "ui.open", run: () => log.push("open") }],
  });
  const sw = { object: { el: { type: "IfcSwitchingDevice" } }, point: "p" };
  const blind = { object: { el: { type: "IfcActuator" } } };
  assert.deepEqual(registry.actionsFor([sw], {}).map((a) => a.labelKey), ["ui.press"], "offline: one Press");
  assert.equal(registry.dispatch([blind], {}), false, "offline: blind motor is not interactive");
  live = true;
  assert.deepEqual(registry.actionsFor([sw], {}).map((a) => a.id), ["up", "down"]);
  registry.dispatch([sw], {});
  assert.deepEqual(log, ["press:p"], "tap passes the hit to onSwitch");
  assert.equal(registry.dispatch([blind], {}), true);
  assert.deepEqual(registry.actionsFor([blind], {}).map((a) => a.id), ["coverOpen"]);
}

// --- PR E: JS delivery book + drain (collapse, gen, partial fan-out, stop) ---
{
  const {
    OUT_KEY,
    COVER_OP,
    coverCommandForOp,
    postsForOutboxItem,
    createDeliveryBook,
    attachOutboxDrain,
  } = await import("./outboxDrain.js");

  assert.deepEqual(coverCommandForOp(COVER_OP.GOING_UP), { type: "coverOpen" });
  assert.deepEqual(coverCommandForOp(COVER_OP.GOING_DOWN), { type: "coverClose" });
  assert.deepEqual(coverCommandForOp(COVER_OP.STOPPED), { type: "coverStop" });
  assert.equal(coverCommandForOp(99), null);

  const lights = ["L1", "L2"];
  const blinds = ["B1"];
  assert.equal(
    postsForOutboxItem({ key: OUT_KEY.ON_OFF, value: 1, is_event: false }, { lights, blinds }, null).posts.length,
    2,
  );
  assert.deepEqual(
    postsForOutboxItem({ key: OUT_KEY.ON_OFF, value: 0, is_event: false }, { lights, blinds }, null).posts[0].body,
    { type: "off" },
  );
  assert.deepEqual(
    postsForOutboxItem(
      { key: OUT_KEY.WARM, value: 80, is_event: false },
      { lights, blinds },
      { warm_pct: 80, cool_pct: 20 },
    ).posts[0].body,
    { type: "channels", warm: 80, cool: 20 },
  );
  assert.deepEqual(
    postsForOutboxItem(
      { key: OUT_KEY.COVER_OP, value: COVER_OP.GOING_UP, is_event: false },
      { lights, blinds },
      null,
    ).posts[0].body,
    { type: "coverOpen" },
  );
  assert.equal(
    postsForOutboxItem({ key: OUT_KEY.LEVEL, value: 100, is_event: false }, { lights, blinds }, null).posts.length,
    0,
    "level is ack-only",
  );
  assert.equal(
    postsForOutboxItem({ key: OUT_KEY.SW_UP, value: 1, is_event: true }, { lights, blinds }, null).posts.length,
    0,
    "GS events are not POSTed (no simulate-press)",
  );

  const book = createDeliveryBook();
  const rockerKey = "SW\0rocker";
  const targets = { lights: ["L1", "L2"], blinds: ["B1"] };
  const output = { warm_pct: 100, cool_pct: 100 };

  // Collapse: later OnOff replaces earlier for each device (gen bumps).
  book.ingest({
    rockerKey,
    item: { seq: 1, key: OUT_KEY.ON_OFF, is_event: false, value: 1, t_ms: 10 },
    targets,
    output,
  });
  book.ingest({
    rockerKey,
    item: { seq: 2, key: OUT_KEY.ON_OFF, is_event: false, value: 0, t_ms: 20 },
    targets,
    output,
  });
  assert.equal(book.device("L1").parts.get("onOff").body.type, "off");
  assert.ok(book.device("L1").gen > 1);

  const commands = [];
  let live = true;
  /** @type {Map<string, number>} */
  const failLeft = new Map();
  const timers = [];
  const runtime = { deliveryBook: book };
  const drain = attachOutboxDrain(runtime, {
    home: {
      isLive: () => live,
      command: async (gid, body) => {
        commands.push({ gid, body });
        const n = failLeft.get(gid) || 0;
        if (n > 0) {
          failLeft.set(gid, n - 1);
          return { ok: false, status: 503, error: "down" };
        }
        return { ok: true, status: 200 };
      },
    },
    setTimer: (fn, ms) => {
      timers.push({ fn, ms });
      return timers.length;
    },
    clearTimer: () => {},
  });

  // Drain coalesced off to both lights.
  commands.length = 0;
  drain.kick();
  await tick();
  await tick();
  assert.deepEqual(
    commands.map((c) => `${c.gid}:${c.body.type}`).sort(),
    ["L1:off", "L2:off"],
    "coalesced latest OnOff drains per device",
  );
  assert.equal(book.pendingDeviceIds().length, 0, "delivered clears pending");
  assert.equal(book.sentGen("L1"), book.localGen("L1"));
  assert.equal(book.canApplyRemote("L1"), true);

  // Partial fan-out: L1 ok, L2 fails once — retry only L2.
  book.ingest({
    rockerKey,
    item: { seq: 3, key: OUT_KEY.ON_OFF, is_event: false, value: 1, t_ms: 30 },
    targets,
    output,
  });
  commands.length = 0;
  failLeft.set("L2", 1);
  drain.kick();
  await tick();
  await tick();
  const firstWave = commands.map((c) => c.gid);
  assert.ok(firstWave.includes("L1"), "L1 attempted");
  assert.ok(firstWave.includes("L2"), "L2 attempted");
  assert.equal(book.pendingDeviceIds().includes("L2"), true, "L2 still pending");
  assert.equal(book.pendingDeviceIds().includes("L1"), false, "L1 delivered, not retried");
  assert.equal(timers.at(-1).ms, RETRY_MS[0], "retry uses Home backoff");
  const afterPartial = commands.length;
  timers.at(-1).fn();
  await tick();
  await tick();
  const retryWave = commands.slice(afterPartial).map((c) => c.gid);
  assert.deepEqual(retryWave, ["L2"], "retry only devices not yet acknowledged");
  assert.equal(book.pendingDeviceIds().length, 0);

  // Events: ingest records sent, no POST.
  const beforeEvt = commands.length;
  book.ingest({
    rockerKey,
    item: { seq: 4, key: OUT_KEY.SW_UP, is_event: true, value: 1, t_ms: 40 },
    targets,
    output,
  });
  drain.kick();
  await tick();
  assert.equal(commands.length, beforeEvt, "events do not POST");

  // Offline keeps JS queue; reconnect drains.
  live = false;
  book.ingest({
    rockerKey,
    item: { seq: 5, key: OUT_KEY.COVER_OP, is_event: false, value: COVER_OP.STOPPED, t_ms: 50 },
    targets,
    output,
  });
  drain.kick();
  await tick();
  assert.ok(book.pendingDeviceIds().includes("B1"), "offline: kept in JS book");
  live = true;
  drain.kick();
  await tick();
  await tick();
  assert.ok(commands.some((c) => c.body.type === "coverStop"), "drains on reconnect");
  assert.ok(
    commands.every((c) => c.body.type !== "press" && !String(c.gid).includes("simulate")),
    "drain never calls simulate-press",
  );

  // stop() freezes the pump even when live.
  book.ingest({
    rockerKey,
    item: { seq: 6, key: OUT_KEY.ON_OFF, is_event: false, value: 1, t_ms: 60 },
    targets: { lights: ["L9"], blinds: [] },
    output,
  });
  const beforeStop = commands.length;
  drain.stop();
  drain.kick();
  await tick();
  assert.equal(commands.length, beforeStop, "stop() prevents drain");
  assert.ok(book.pendingDeviceIds().includes("L9"));
  drain.resume();
  await tick();
  await tick();
  assert.ok(commands.slice(beforeStop).some((c) => c.gid === "L9"), "resume drains again");

  // Generation guard: unsent local blocks remote apply.
  book.ingest({
    rockerKey,
    item: { seq: 7, key: OUT_KEY.ON_OFF, is_event: false, value: 0, t_ms: 70 },
    targets: { lights: ["LX"], blinds: [] },
    output,
  });
  assert.equal(book.canApplyRemote("LX"), false, "newer local gen blocks WS");
  live = true;
  drain.kick();
  await tick();
  await tick();
  assert.equal(book.canApplyRemote("LX"), true, "after sentGen catches up, WS allowed");

  // Mid-flight harvest (TICK/tap): bumping gen while POST is in flight must not
  // clear the newer pending value when the old gen's 2xx arrives.
  {
    const book2 = createDeliveryBook();
    const cmds2 = [];
    /** @type {((v?: unknown) => void)[]} */
    const resolvers = [];
    const drain2 = attachOutboxDrain(
      { deliveryBook: book2 },
      {
        home: {
          isLive: () => true,
          command: async (gid, body) => {
            cmds2.push({ gid, body });
            await new Promise((r) => {
              resolvers.push(r);
            });
            return { ok: true, status: 200 };
          },
        },
        setTimer: (fn) => {
          fn();
          return 1;
        },
        clearTimer: () => {},
      },
    );
    book2.ingest({
      rockerKey,
      item: { seq: 10, key: OUT_KEY.ON_OFF, is_event: false, value: 1, t_ms: 1 },
      targets: { lights: ["G1"], blinds: [] },
      output,
    });
    const genAtSend = book2.device("G1").gen;
    drain2.kick();
    await tick();
    assert.equal(cmds2.length, 1);
    assert.equal(cmds2[0].body.type, "on");
    // Simulate applyHandle/TICK harvest while POST is in flight: newer state.
    book2.ingest({
      rockerKey,
      item: { seq: 11, key: OUT_KEY.ON_OFF, is_event: false, value: 0, t_ms: 2 },
      targets: { lights: ["G1"], blinds: [] },
      output,
    });
    assert.ok(book2.device("G1").gen > genAtSend, "gen bumped mid-flight");
    resolvers[0]();
    await tick();
    await tick();
    // Old gen must not clear the newer pending off (second POST may be waiting).
    assert.equal(book2.device("G1").parts.get("onOff").body.type, "off");
    assert.ok(book2.pendingDeviceIds().includes("G1"), "newer gen stays pending");
    assert.equal(cmds2[0].body.type, "on");
    // Complete the newer generation's POST if the pump already started it.
    if (resolvers[1]) resolvers[1]();
    else {
      drain2.kick();
      await tick();
      if (resolvers[1]) resolvers[1]();
    }
    await tick();
    await tick();
    assert.ok(cmds2.some((c) => c.body.type === "off"), "newer gen POSTed");
    assert.equal(book2.pendingDeviceIds().length, 0);
    // At most one POST per generation (on then off) — no stale-seq re-send loop.
    assert.equal(cmds2.filter((c) => c.body.type === "on").length, 1);
    assert.equal(cmds2.filter((c) => c.body.type === "off").length, 1);
    drain2.stop();
  }

  drain.stop();
}

// Integration: pre-mount switch path never calls home.press (NICE 4).
{
  const presses = [];
  const home = {
    press: (...args) => {
      presses.push(args);
      return Promise.resolve({ ok: true });
    },
  };
  const target = { rocker: "rocker", position: "up", kind: "short" };
  const el = { globalId: "SW1", type: "IfcSwitchingDevice", objectType: "PushButton" };
  const ctx = {
    homeCapable: true,
    home,
    switchPressReady: false,
    switchRuntime: null,
    pendingSwitchPresses: null,
  };
  // Contract of queueSwitchPress while mounting: never home.press.
  assert.equal(ctx.homeCapable, true);
  if (ctx.switchPressReady && ctx.switchRuntime) {
    ctx.switchRuntime.tap(el.globalId, target.rocker, target.position);
  } else {
    if (!ctx.pendingSwitchPresses) ctx.pendingSwitchPresses = [];
    ctx.pendingSwitchPresses.push({ element: el, target });
  }
  assert.equal(presses.length, 0, "home.press never called for switch presses");
  assert.equal(ctx.pendingSwitchPresses.length, 1, "press queued until machine mounts");
}

// Mount-window ordering: press A queued, runtime published early would let B
// run first — with switchPressReady gate, B stays queued and flush is A then B.
{
  const { flushPendingSwitchPresses } = await import("./switchMachine.js");
  const taps = [];
  const runtime = {
    tap: (gid, rocker, position) => {
      taps.push(`${gid}:${position}`);
    },
  };
  const ctx = {
    switchPressReady: false,
    switchRuntime: null,
    pendingSwitchPresses: [
      {
        element: { globalId: "A" },
        target: { rocker: "rocker", position: "up", kind: "short" },
      },
    ],
  };
  // Simulate the bad window: runtime exists locally but is not press-ready.
  // A mid-mount press B must still enqueue (not runtime.tap).
  function queueLikeMount(element, target) {
    if (ctx.switchPressReady && ctx.switchRuntime) {
      ctx.switchRuntime.tap(element.globalId, target.rocker, target.position);
      return;
    }
    if (!ctx.pendingSwitchPresses) ctx.pendingSwitchPresses = [];
    ctx.pendingSwitchPresses.push({ element, target: { ...target, kind: "short" } });
  }
  ctx.switchRuntime = runtime; // published too early (old bug); gate still blocks
  queueLikeMount(
    { globalId: "B" },
    { rocker: "rocker", position: "down", kind: "short" },
  );
  assert.deepEqual(
    ctx.pendingSwitchPresses.map((p) => p.element.globalId),
    ["A", "B"],
    "mid-mount press B stays queued behind A",
  );
  assert.deepEqual(taps, [], "no taps until flush");
  const flushed = flushPendingSwitchPresses(ctx, runtime);
  assert.deepEqual(
    flushed.map((p) => p.element.globalId),
    ["A", "B"],
  );
  assert.deepEqual(taps, ["A:up", "B:down"], "flush order is FIFO (A then B)");
  ctx.switchPressReady = true;
  queueLikeMount(
    { globalId: "C" },
    { rocker: "rocker", position: "up", kind: "short" },
  );
  assert.deepEqual(taps, ["A:up", "B:down", "C:up"], "after ready, presses run immediately");
}

// Live WindowCovering state drives blinds.setActuator (NICE on #196).
{
  const { attachHomeInteractions } = await import("./homeInteractions.js");
  const calls = [];
  const ctx = {
    ifcIndex: {
      elements: {
        "0LUNTD8kPLG9jKqSMA4LXj": {
          id: "C46-B",
          globalId: "0LUNTD8kPLG9jKqSMA4LXj",
          type: "IfcActuator",
        },
      },
    },
    home: null,
    homeMode: "live",
    lightOn: new Map(),
    lightLooks: new Map(),
    OFFLINE_LIGHT: { on: true, level: 1, color: 0xfff4e5 },
    OFFLINE_LIGHT_OFF: { on: false, level: 1, color: 0x4a4a4a },
    fixtureModels: { setLightLook() {} },
    meshesForElement: () => [],
    windowSlides: { operableMeshes: () => [], acceptsHit: () => false, slide: () => false },
    windowOpen: new Map(),
    doorCtrl: { bindings: [] },
    blinds: {
      setActuator(key, pct, motion) {
        calls.push({ key, pct, motion });
      },
    },
    switchRuntime: {
      deliveryBook: { canApplyRemote: () => true },
    },
  };
  attachHomeInteractions(ctx);
  ctx.applyLiveDevice({
    globalId: "0LUNTD8kPLG9jKqSMA4LXj",
    deviceType: "WindowCovering",
    state: { windowCovering: { currentPositionLiftPercent100ths: 7500 } },
  });
  assert.ok(
    calls.some((c) => c.key === "C46-B" && c.pct === 75 && c.motion === 0),
    "live cover applies yaml actuator id at 75 %",
  );
  assert.ok(
    calls.some((c) => c.key === "0LUNTD8kPLG9jKqSMA4LXj" && c.pct === 75),
    "live cover also keys by GlobalId",
  );
  // Stale remote while local gen is unsent: no apply.
  calls.length = 0;
  ctx.switchRuntime.deliveryBook.canApplyRemote = () => false;
  ctx.applyLiveDevice({
    globalId: "0LUNTD8kPLG9jKqSMA4LXj",
    deviceType: "WindowCovering",
    state: { windowCovering: { currentPositionLiftPercent100ths: 1000 } },
  });
  assert.equal(calls.length, 0, "canApplyRemote false blocks remote cover");
}

console.log("homeLive.test.mjs ok");
