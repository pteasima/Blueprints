/**
 * Real HTTP + WebSocket mock Home server against createHomeClient.
 * Complements the FakeWS harness in homeLive.test.mjs with the browser-facing
 * contract used by scripts/smoke-home-live.mjs.
 */
import assert from "node:assert/strict";
import { createHomeClient } from "./homeLive.js";
import { createHomeMockServer, defaultMockDevices } from "./homeMockServer.mjs";

const tick = () => new Promise((r) => setImmediate(r));
const waitFor = async (pred, ms = 3000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (pred()) return;
    await new Promise((r) => setTimeout(r, 20));
  }
  throw new Error("waitFor timed out");
};

{
  const mock = createHomeMockServer();
  const { baseUrl } = await mock.listen();
  const statuses = [];
  const seen = [];
  const client = createHomeClient({
    baseUrl,
    onStatus: (s) => statuses.push(s),
    onDevice: (d) => seen.push(d.globalId),
  });
  assert.equal(client.status(), "off");
  client.start();
  await waitFor(() => client.isLive());
  assert.ok(statuses.includes("connecting") || statuses.includes("live"));
  assert.equal(client.status(), "live");
  assert.equal(client.simulation(), true);
  assert.ok(mock.socketCount() >= 1);
  assert.ok(client.device("14ZuYBBinKg8wsRph5kS9K"));
  assert.equal(client.device("14ZuYBBinKg8wsRph5kS9K").state.onOff.onOff, false);

  // Live state push reflects in the client.
  const lit = structuredClone(client.device("14ZuYBBinKg8wsRph5kS9K"));
  lit.state.onOff.onOff = true;
  lit.state.levelControl.currentLevel = 127;
  mock.pushState(lit);
  await waitFor(() => client.device("14ZuYBBinKg8wsRph5kS9K").state.onOff.onOff === true);
  assert.equal(client.device("14ZuYBBinKg8wsRph5kS9K").state.levelControl.currentLevel, 127);

  // Commands POST cleanly and echo state.
  const cmd = await client.command("14ZuYBBinKg8wsRph5kS9K", { type: "on" });
  assert.equal(cmd.ok, true);
  assert.ok(mock.requests.some((r) => r.method === "POST" && r.url.includes("/commands")));
  await waitFor(() => mock.device("14ZuYBBinKg8wsRph5kS9K").state.onOff.onOff === true);

  const cover = await client.command("25PHXKIb1TK9y4DRLd7PFd", { type: "coverClose" });
  assert.equal(cover.ok, true);
  assert.equal(
    mock.device("25PHXKIb1TK9y4DRLd7PFd").state.windowCovering.currentPositionLiftPercent100ths,
    10000,
  );

  const channels = await client.command("14ZuYBBinKg8wsRph5kS9K", {
    type: "channels",
    warm: 40,
    cool: 60,
  });
  assert.equal(channels.ok, true);
  assert.deepEqual(mock.device("14ZuYBBinKg8wsRph5kS9K").state.derived.channels, {
    warm: 40,
    cool: 60,
  });

  client.stop();
  await tick();
  assert.equal(client.status(), "off");
  await mock.close();
}

{
  // Health failure → unreachable (no WS).
  const mock = createHomeMockServer();
  const { baseUrl, port } = await mock.listen();
  await mock.close();
  const statuses = [];
  const client = createHomeClient({
    baseUrl: `http://127.0.0.1:${port}`,
    onStatus: (s) => statuses.push(s),
    setTimer: (fn) => {
      /* do not auto-retry in this test */
      return 0;
    },
    clearTimer: () => {},
  });
  client.start();
  await waitFor(() => statuses.includes("unreachable"), 5000);
  client.stop();
}

assert.ok(defaultMockDevices().length >= 4);
console.log("homeMockServer.test.mjs: ok");
