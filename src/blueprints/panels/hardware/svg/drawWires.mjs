import { WIRE_COLORS } from "../catalogue.mjs";
import { esc } from "./util.mjs";

export function drawWires(parts, p, layout) {
  parts.push(`<g id="wires">`);
  const ports = p.ports;
  const ductMidUpperElec =
    p.zones.upper.y + p.zones.upper.heightMm + p.ductMm / 2;
  const ductMidElecBarrier =
    p.zones.electronics.y + p.zones.electronics.heightMm + p.ductMm / 2;

  let lane = 0;
  const lanePitch = 1.05;
  const traceById = new Map(
    layout.circuits.map((c) => [c.id, c.trace || c.label || c.id]),
  );

  function sideX(pt, towardX) {
    const gutter = 3.5 + (lane % 5) * 0.9;
    return towardX >= pt.x ? pt.x + gutter : pt.x - gutter;
  }

  function route(fromKey, toKey, wireClass, circuitId, extraClass = "") {
    const a = ports[fromKey];
    const b = ports[toKey];
    if (!a || !b) return;
    const col = WIRE_COLORS[wireClass]?.color || "#78909c";
    const lo = Math.min(a.y, b.y);
    const hi = Math.max(a.y, b.y);
    let hy;
    if (lo < p.zones.electronics.y && hi >= p.zones.electronics.y) {
      hy = ductMidUpperElec + (lane % 14) * lanePitch - 6;
    } else if (hi >= p.zones.barrier.y) {
      hy = ductMidElecBarrier + (lane % 10) * lanePitch - 4;
    } else if (lo >= p.zones.electronics.y && hi < p.zones.barrier.y) {
      hy = (a.y + b.y) / 2 + (lane % 5) * lanePitch;
    } else {
      hy = ductMidUpperElec + (lane % 10) * lanePitch - 4;
    }
    const ax = sideX(a, b.x);
    const bx = sideX(b, a.x);
    const path = `M ${a.x} ${a.y} L ${ax} ${a.y} L ${ax} ${hy} L ${bx} ${hy} L ${bx} ${b.y} L ${b.x} ${b.y}`;
    lane += 1;
    const trace = traceById.get(circuitId) || circuitId;
    parts.push(
      // data-search used to repeat data-trace verbatim (~150–370 KB per panel).
      // Search/trace UI fall back to data-trace (docs/panels-app.js).
      `<path class="wire hit ${extraClass}" data-circuit="${esc(circuitId)}" data-trace="${esc(trace)}" data-wire-class="${esc(wireClass)}" stroke="${col}" d="${path}"/>`,
    );
  }

  route("eth-uplink-entry", "unifi-P1", "ETH", "ckt-eth-uplink", "eth");
  if ((p.unifis || []).length > 1) {
    route("unifi-P5", "unifi2-P1", "ETH", "ckt-eth-uplink", "eth");
  }
  for (const esp of p.esps) {
    const ethId = `ckt-eth-${esp.id}`;
    const flex = esp.flexIndex || 1;
    const port = esp.ethFlexPort || esp.ethPort;
    const ethTrace = `UniFi Flex Mini (Port ${esp.ethPort}) -> Cat6 patch -> ESP32-P4 #${esp.index} (${esp.id}) RJ45`;
    traceById.set(ethId, ethTrace);
    const fromKey =
      flex === 1 ? `unifi-P${port}` : `unifi${flex}-P${port}`;
    route(fromKey, `${esp.id}-rj45`, "ETH", ethId, "eth");
  }

  route("mains-L", "rcbo-in-L", "L", "ckt-mains-24");
  route("mains-N", "rcbo-in-N", "N", "ckt-mains-24");
  if (p.wago221) {
    route("rcbo-out-L", "wago221-L", "L", "ckt-mains-24");
    route("rcbo-out-N", "wago221-N", "N", "ckt-mains-24");
    route("mains-PE", "wago221-PE", "PE", "ckt-mains-24");
    (p.ndrs || [p.ndr]).forEach((n, idx) => {
      const tag = idx === 0 ? "ndr" : `ndr${idx + 1}`;
      route("wago221-L", `${tag}-L`, "L", "ckt-mains-24");
      route("wago221-N", `${tag}-N`, "N", "ckt-mains-24");
      route("wago221-PE", `${tag}-PE`, "PE", "ckt-mains-24");
    });
  } else {
    route("rcbo-out-L", "ndr-L", "L", "ckt-mains-24");
    route("rcbo-out-N", "ndr-N", "N", "ckt-mains-24");
    route("mains-PE", "ndr-PE", "PE", "ckt-mains-24");
  }
  route("rcbo-out-L", "hdr-L", "L", "ckt-mains-5");
  route("rcbo-out-N", "hdr-N", "N", "ckt-mains-5");
  route("rcbo-out-L", "socket-L", "L", "ckt-mains-socket");
  route("rcbo-out-N", "socket-N", "N", "ckt-mains-socket");
  route("mains-PE", "socket-PE", "PE", "ckt-mains-socket");

  // NDR -> PTFIX feeds
  route("ndr-+V", "ptfix-p-feed", "V24", "ckt-24v-dist");
  route("ndr--V", "ptfix-n-feed", "G24", "ckt-24v-dist");

  // PTFIX -> each D4184 supply
  let outIdx = 0;
  for (const pwm of p.pwms) {
    const pi = (outIdx % 24) + 1;
    route(`ptfix-p-${pi}`, `${pwm.id}-24V+`, "V24", "ckt-24v-dist");
    route(`ptfix-n-${pi}`, `${pwm.id}-24V-`, "G24", "ckt-24v-dist");
    outIdx += 1;
  }

  // Light +24V cores -> red PTFIX (never through D4184)
  for (const light of p.lights || []) {
    const p1 = light.ptfixPlus1;
    const p2 = light.ptfixPlus2;
    if (p1) {
      route(
        `light-${light.blueprintsId}-24v1`,
        `ptfix-p-${p1}`,
        "V24",
        "ckt-24v-dist",
      );
    }
    if (p2) {
      route(
        `light-${light.blueprintsId}-24v2`,
        `ptfix-p-${p2}`,
        "V24",
        "ckt-24v-dist",
      );
    }
  }

  for (const esp of p.esps) {
    route("hdr-+V", `${esp.id}-vsys`, "V5", "ckt-5v-dist");
    route("hdr--V", `${esp.id}-gnd`, "G5", "ckt-5v-dist");
    // Shared GND from PTFIX black to ESP
    route("ptfix-n-feed", `${esp.id}-gnd`, "G24", "ckt-24v-dist");
  }

  for (const c of layout.circuits) {
    if (!c.ports) continue;
    if (c.kind === "pwm_drive") {
      route(c.ports.esp, c.ports.ampIn, c.wireClass, c.id);
      if (c.ports.ampGnd) {
        route(`${c.esp32}-gnd`, c.ports.ampGnd, "G5", c.id);
      }
      // Direct Warm-/Cool- from top entry to OUT-
      if (c.ports.lightReturn) {
        route(c.ports.lightReturn, c.ports.ampOut, c.outClass, c.id);
      }
    } else if (c.kind === "blind_coil" && c.ports.esp && c.ports.relay) {
      // ESP GPIO drives M457V IN directly (no D4184 coil driver).
      route(c.ports.esp, c.ports.relay, c.wireClass, c.id);
    } else if (c.directToEsp && c.ports.esp && c.ports.ceiling) {
      route(c.ports.esp, c.ports.ceiling, c.wireClass, c.id, "utp");
    }
  }

  parts.push(`</g>`);
}