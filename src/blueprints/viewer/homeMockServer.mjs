/**
 * Lightweight local mock of Home's live-mode HTTP + WebSocket contract for
 * viewer tests. Mirrors what `homeLive.js` talks to (GET /health, WS /events
 * with snapshot/state/switch, POST /devices/{id}/commands). No Home dependency.
 *
 * Spec surface: docs/Home.md + viewer README "Live Home" (Home openapi at
 * the pin recorded there). Blueprints is public and never fetches private Home.
 */

import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";

/**
 * @typedef {{
 *   globalId: string,
 *   blueprintsId?: string,
 *   deviceType: string,
 *   online?: boolean,
 *   state?: object,
 * }} MockDevice
 */

/**
 * RFC6455 accept key for the Sec-WebSocket-Key header.
 * @param {string} key
 */
function acceptKey(key) {
  return createHash("sha1")
    .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
    .digest("base64");
}

/**
 * Encode a text WebSocket frame (server → client, no mask).
 * @param {string} text
 */
function encodeTextFrame(text) {
  const payload = Buffer.from(text, "utf8");
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

/**
 * Decode one or more client frames; yields text payloads (ignores controls).
 * @param {Buffer} buf
 * @returns {{ texts: string[], rest: Buffer }}
 */
function decodeClientFrames(buf) {
  const texts = [];
  let offset = 0;
  while (offset + 2 <= buf.length) {
    const b0 = buf[offset];
    const b1 = buf[offset + 1];
    const opcode = b0 & 0x0f;
    const masked = (b1 & 0x80) !== 0;
    let len = b1 & 0x7f;
    let hdr = 2;
    if (len === 126) {
      if (offset + 4 > buf.length) break;
      len = buf.readUInt16BE(offset + 2);
      hdr = 4;
    } else if (len === 127) {
      if (offset + 10 > buf.length) break;
      const big = buf.readBigUInt64BE(offset + 2);
      if (big > BigInt(Number.MAX_SAFE_INTEGER)) break;
      len = Number(big);
      hdr = 10;
    }
    const maskLen = masked ? 4 : 0;
    if (offset + hdr + maskLen + len > buf.length) break;
    let payload = buf.subarray(offset + hdr + maskLen, offset + hdr + maskLen + len);
    if (masked) {
      const mask = buf.subarray(offset + hdr, offset + hdr + 4);
      const decoded = Buffer.alloc(len);
      for (let i = 0; i < len; i++) decoded[i] = payload[i] ^ mask[i % 4];
      payload = decoded;
    }
    offset += hdr + maskLen + len;
    if (opcode === 0x1) texts.push(payload.toString("utf8"));
    if (opcode === 0x8) {
      /* close */
    }
    if (opcode === 0x9) {
      /* ping — ignore in tests */
    }
  }
  return { texts, rest: buf.subarray(offset) };
}

/**
 * Default bedroom-1.11-ish devices used by smoke tests.
 * @returns {MockDevice[]}
 */
export function defaultMockDevices() {
  const light = (globalId, blueprintsId, on = false, level = 254) => ({
    globalId,
    blueprintsId,
    deviceType: "ColorTemperatureLight",
    online: true,
    state: {
      onOff: { onOff: on },
      levelControl: { currentLevel: level },
      colorControl: { colorTemperatureMireds: 370 },
      derived: { channels: { warm: on ? 100 : 0, cool: on ? 100 : 0 } },
    },
  });
  const cover = (globalId, blueprintsId, hundredths = 5000) => ({
    globalId,
    blueprintsId,
    deviceType: "WindowCovering",
    online: true,
    state: {
      windowCovering: {
        currentPositionLiftPercent100ths: hundredths,
        targetPositionLiftPercent100ths: hundredths,
      },
    },
  });
  const sw = (globalId, blueprintsId, objectType = "PushButton") => ({
    globalId,
    blueprintsId,
    deviceType: "GenericSwitch",
    online: true,
    objectType,
    state: {},
  });
  return [
    light("14ZuYBBinKg8wsRph5kS9K", "C12-S", false),
    light("0VXuu0$YjGlh8xXatrQt$x", "C2-S", false),
    cover("25PHXKIb1TK9y4DRLd7PFd", "C16-B", 5000),
    sw("0rrGAra69KtRb32JPs4SoS", "C10-V"),
    sw("1idg7xoMbG6ejEWIf1oOJn", "C32-V-1"),
  ];
}

/**
 * Start a mock Home server on an ephemeral local port.
 *
 * @param {{
 *   devices?: MockDevice[],
 *   simulation?: boolean,
 *   host?: string,
 * }} [opts]
 */
export function createHomeMockServer(opts = {}) {
  /** @type {Map<string, MockDevice>} */
  const devices = new Map();
  for (const d of opts.devices || defaultMockDevices()) {
    devices.set(d.globalId, structuredClone(d));
  }
  const simulation = opts.simulation !== false;
  /** @type {import('node:net').Socket[]} */
  const sockets = [];
  /** @type {{ method: string, url: string, body?: any }[]} */
  const requests = [];

  function cors(res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }

  function sendJson(res, status, body) {
    cors(res);
    const raw = JSON.stringify(body);
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(raw),
    });
    res.end(raw);
  }

  function broadcast(msg) {
    const frame = encodeTextFrame(JSON.stringify(msg));
    for (const sock of sockets) {
      if (!sock.destroyed) sock.write(frame);
    }
  }

  function applyCommand(globalId, body) {
    const device = devices.get(globalId);
    if (!device) return { ok: false, status: 404, error: { code: "not_found", message: "unknown device" } };
    if (device.deviceType === "ColorTemperatureLight") {
      const st = device.state || (device.state = {});
      if (!st.onOff) st.onOff = { onOff: false };
      if (!st.levelControl) st.levelControl = { currentLevel: 254 };
      if (!st.colorControl) st.colorControl = { colorTemperatureMireds: 370 };
      if (!st.derived) st.derived = { channels: { warm: 100, cool: 100 } };
      if (body?.type === "on") st.onOff.onOff = true;
      else if (body?.type === "off") st.onOff.onOff = false;
      else if (body?.type === "toggle") st.onOff.onOff = !st.onOff.onOff;
      else if (body?.type === "channels") {
        const warm = Number(body.warm) || 0;
        const cool = Number(body.cool) || 0;
        st.derived.channels = { warm, cool };
        st.onOff.onOff = warm > 0 || cool > 0;
        const levelPct = Math.max(warm, cool);
        st.levelControl.currentLevel = Math.round((levelPct / 100) * 254);
      } else {
        return { ok: false, status: 422, error: { code: "bad_type", message: "unsupported command" } };
      }
      broadcast({ type: "state", device: structuredClone(device) });
      return { ok: true, status: 200, body: { ok: true } };
    }
    if (device.deviceType === "WindowCovering") {
      const st = device.state || (device.state = {});
      if (!st.windowCovering) st.windowCovering = {};
      if (body?.type === "coverOpen") {
        st.windowCovering.targetPositionLiftPercent100ths = 0;
        st.windowCovering.currentPositionLiftPercent100ths = 0;
      } else if (body?.type === "coverClose") {
        st.windowCovering.targetPositionLiftPercent100ths = 10000;
        st.windowCovering.currentPositionLiftPercent100ths = 10000;
      } else if (body?.type === "coverStop") {
        /* keep current */
      } else {
        return { ok: false, status: 422, error: { code: "bad_type", message: "unsupported command" } };
      }
      broadcast({ type: "state", device: structuredClone(device) });
      return { ok: true, status: 200, body: { ok: true } };
    }
    return { ok: false, status: 422, error: { code: "bad_type", message: "not controllable" } };
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    cors(res);
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method === "GET" && url.pathname === "/health") {
      requests.push({ method: "GET", url: url.pathname });
      sendJson(res, 200, {
        status: "ok",
        devices: devices.size,
        online: devices.size,
        simulation,
        uptimeSeconds: 1,
      });
      return;
    }
    if (req.method === "POST") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      let body = {};
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
      } catch {
        body = {};
      }
      requests.push({ method: "POST", url: url.pathname, body });
      const cmdMatch = url.pathname.match(/^\/devices\/([^/]+)\/commands$/);
      if (cmdMatch) {
        const globalId = decodeURIComponent(cmdMatch[1]);
        const result = applyCommand(globalId, body);
        if (!result.ok) {
          sendJson(res, result.status, { error: result.error });
          return;
        }
        sendJson(res, 200, result.body);
        return;
      }
      const pressMatch = url.pathname.match(/^\/simulate\/devices\/([^/]+)\/press$/);
      if (pressMatch) {
        const globalId = decodeURIComponent(pressMatch[1]);
        broadcast({
          type: "switch",
          event: {
            globalId,
            rocker: body.rocker || "rocker",
            position: body.position || "up",
            event: "initialPress",
          },
        });
        sendJson(res, 200, { ok: true });
        return;
      }
    }
    sendJson(res, 404, { error: { code: "not_found", message: "missing" } });
  });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    if (url.pathname !== "/events") {
      socket.destroy();
      return;
    }
    const key = req.headers["sec-websocket-key"];
    if (!key || typeof key !== "string") {
      socket.destroy();
      return;
    }
    const headers = [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${acceptKey(key)}`,
      "",
      "",
    ].join("\r\n");
    socket.write(headers);
    if (head?.length) socket.unshift(head);
    sockets.push(socket);
    let buf = Buffer.alloc(0);
    socket.on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      const decoded = decodeClientFrames(buf);
      buf = decoded.rest;
      /* mock ignores client→server WS payloads */
    });
    socket.on("close", () => {
      const i = sockets.indexOf(socket);
      if (i >= 0) sockets.splice(i, 1);
    });
    socket.on("error", () => {
      const i = sockets.indexOf(socket);
      if (i >= 0) sockets.splice(i, 1);
    });
    // Contract: first message is the full snapshot.
    socket.write(
      encodeTextFrame(
        JSON.stringify({ type: "snapshot", devices: [...devices.values()].map((d) => structuredClone(d)) }),
      ),
    );
  });

  const host = opts.host || "127.0.0.1";

  return {
    /** @returns {Promise<{ port: number, baseUrl: string }>} */
    async listen() {
      await new Promise((resolve) => server.listen(0, host, resolve));
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      return { port, baseUrl: `http://${host}:${port}` };
    },
    close() {
      for (const sock of sockets) {
        try {
          sock.destroy();
        } catch {
          /* ignore */
        }
      }
      sockets.length = 0;
      return new Promise((resolve) => server.close(() => resolve()));
    },
    devices,
    requests,
    broadcast,
    /** Push a full device state update over /events. */
    pushState(device) {
      const copy = structuredClone(device);
      devices.set(copy.globalId, copy);
      broadcast({ type: "state", device: copy });
    },
    /** @param {string} globalId */
    device(globalId) {
      return devices.get(globalId);
    },
    socketCount: () => sockets.length,
    /** Test helper: unique nonce so parallel smokes don't collide on identity. */
    nonce: randomBytes(4).toString("hex"),
  };
}
