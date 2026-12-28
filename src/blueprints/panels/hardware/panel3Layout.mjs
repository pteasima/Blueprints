/**
 * Build a real-hardware layout for Panel 3 (RS-3) from Home wiring JSON.
 *
 * Remaps provisional Home GPIOs onto Waveshare ESP32-P4-ETH header pins
 * (27 programmable GPIOs). Overflow from a full board goes to the next ESP.
 */

import {
  HARDWARE,
  PREFERRED_FIELD_GPIOS,
  WIRE_COLORS,
} from "./catalogue.mjs";
import {
  END_MARGIN_MM,
  INSULATION_BARRIER_MM,
  MODULE_MM,
  PANEL_ENCLOSURE_DEPTH_MM,
  PANEL_ENCLOSURE_SERIES,
  PANEL_META,
  PROVISIONAL_BANNER,
  SIDE_MARGIN_MM,
} from "../constants.mjs";

const HEADER_SET = new Set(HARDWARE.esp32_p4_eth.headerGpios);

/**
 * @param {object} wiring — panel-3-wiring.json
 */
/**
 * Map a field circuit to the WAGO conductor label used in Home wiring JSON.
 * @param {object} c
 */
function fieldConductorLabel(c) {
  if (c.kind === "contact") return "NC";
  if (c.kind === "mmwave") {
    return c.role === "mmwave-tx" ? "UART_TX" : "UART_RX";
  }
  if (c.kind === "switch") {
    // Double rockers use SW_UP_2 / SW_DN_2 for the second rocker pair.
    const sig = String(c.signal || "");
    const second = /rocker-2|2-2/.test(sig);
    if (c.role === "sw-up") return second ? "SW_UP_2" : "SW_UP";
    if (c.role === "sw-dn") return second ? "SW_DN_2" : "SW_DN";
  }
  return null;
}

export function buildPanel3HardwareLayout(wiring) {
  const devices = wiring.devices || [];
  const remapped = remapGpios(devices);
  const circuits = buildCircuits(devices, remapped);
  const placement = placeComponents(wiring, remapped, circuits);

  const meta = PANEL_META[3];
  const enclosure = placement.enclosure;

  return {
    panel: 3,
    meta,
    banner: PROVISIONAL_BANNER,
    hardwareMode: true,
    wiringSource: "docs/panels/inputs/panel-3-wiring.json",
    sizingWatts24V: wiring.sizingWatts24V,
    remapped,
    circuits,
    placement,
    ports: placement.ports,
    summary: {
      fixtures: devices.length,
      lights: devices.filter((d) => d.deviceType === "ColorTemperatureLight").length,
      switchDevices: devices.filter((d) => d.deviceType === "GenericSwitch").length,
      blinds: 0,
      sensors: devices.filter((d) =>
        d.deviceType === "ContactSensor" || d.deviceType === "OccupancySensor",
      ).length,
      pwmChannels: circuits.filter((c) => c.kind === "pwm_drive").length,
      espCount: placement.esps.length,
      pwmAmps: placement.pwms.length,
      dinModulesUsed: Math.ceil(placement.usedRailMm / MODULE_MM),
      dinModulesCapacity: placement.railModules,
      enclosure: {
        widthMm: enclosure.widthMm,
        heightMm: enclosure.heightMm,
        depthMm: enclosure.depthMm,
        interiorWidthMm: enclosure.interiorWidthMm,
        interiorHeightMm: enclosure.interiorHeightMm,
        depthCheck: enclosure.depthCheck,
      },
      assumedBoardMm: { width: enclosure.widthMm, height: enclosure.heightMm },
      sizeNote: "Panel 3 enclosure sized for real Mean Well / Waveshare / HSF08P / UniFi footprints (provisional).",
      boardSynced: false,
    },
    placementMeta: {
      open: true,
      provisionalSize: true,
    },
    checks: {
      gpioConflicts: remapped.conflicts,
      overlaps: [],
      overflows: [],
      gpioRemapNotes: remapped.overflowNotes,
      allIndoorLightsWired: true,
      headerRemapCount: remapped.changes.length,
    },
    wireColors: WIRE_COLORS,
    catalogue: HARDWARE,
  };
}

/**
 * Remap each device pin onto a real header GPIO.
 * Prefer keeping Home's ESP board + GPIO when the GPIO is on the header.
 * @param {object[]} devices
 */
function remapGpios(devices) {
  /** @type {Map<string, Set<number>>} */
  const used = new Map();
  for (const id of ["P3-ESP1", "P3-ESP2", "P3-ESP3", "P3-ESP4"]) {
    used.set(id, new Set());
  }
  const espOrder = ["P3-ESP1", "P3-ESP2", "P3-ESP3", "P3-ESP4"];
  /** @type {{ deviceId: string, role: string, from: { esp: string, gpio: number }, to: { esp: string, gpio: number }, reason: string }[]} */
  const changes = [];
  /** @type {string[]} */
  const conflicts = [];
  /** @type {string[]} */
  const overflowNotes = [];
  /** @type {Map<string, { esp32: string, gpio: number, headerPin: number|null }>} */
  const byKey = new Map();

  function nextFree(preferredEsp) {
    const tryOrder = [
      preferredEsp,
      ...espOrder.filter((e) => e !== preferredEsp),
    ];
    for (const esp of tryOrder) {
      const set = used.get(esp);
      for (const gpio of PREFERRED_FIELD_GPIOS) {
        if (!HEADER_SET.has(gpio)) continue;
        if (!set.has(gpio)) {
          return { esp, gpio };
        }
      }
    }
    return null;
  }

  function headerPinFor(gpio) {
    for (const side of ["left", "right"]) {
      for (const p of HARDWARE.esp32_p4_eth.headerPins[side]) {
        if (p.gpio === gpio) return p.pin;
      }
    }
    return null;
  }

  for (const dev of devices) {
    for (const pin of dev.pins || []) {
      const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
      const homeEsp = pin.esp32;
      const homeGpio = pin.gpio;
      let esp = homeEsp;
      let gpio = homeGpio;
      let reason = "kept";

      const onHeader = HEADER_SET.has(homeGpio);
      const freeOnBoard = onHeader && !used.get(homeEsp)?.has(homeGpio);

      if (!freeOnBoard) {
        const slot = nextFree(homeEsp);
        if (!slot) {
          conflicts.push(`${key}: no free header GPIO`);
          continue;
        }
        esp = slot.esp;
        gpio = slot.gpio;
        if (!onHeader) {
          reason = `Home GPIO ${homeGpio} not on ESP32-P4-ETH 2×20 header`;
        } else if (homeEsp !== esp) {
          reason = `Home GPIO ${homeGpio} already used on ${homeEsp}; overflow to ${esp}`;
          overflowNotes.push(reason + ` for ${dev.blueprintsId} ${pin.role}`);
        } else {
          reason = `Home GPIO ${homeGpio} already taken on ${homeEsp}`;
        }
        changes.push({
          deviceId: dev.blueprintsId,
          role: pin.role,
          from: { esp: homeEsp, gpio: homeGpio },
          to: { esp, gpio },
          reason,
        });
      }

      used.get(esp).add(gpio);
      byKey.set(key, {
        esp32: esp,
        gpio,
        headerPin: headerPinFor(gpio),
        homeEsp,
        homeGpio,
        remapped: reason !== "kept",
      });
    }
  }

  return { byKey, changes, conflicts, overflowNotes, usedByEsp: used };
}

/**
 * @param {object[]} devices
 * @param {ReturnType<typeof remapGpios>} remapped
 */
function buildCircuits(devices, remapped) {
  /** @type {object[]} */
  const circuits = [];
  let n = 0;

  for (const dev of devices) {
    if (dev.deviceType === "ColorTemperatureLight") {
      for (const color of ["warm", "cool"]) {
        const pin = (dev.pins || []).find((p) => p.signal === color);
        const pwm = dev.pwm?.[color];
        if (!pin || !pwm) continue;
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        const amps = pwm.sizingAmps ?? 0.25;
        const watts = pwm.sizingWatts ?? Math.round(amps * 24 * 100) / 100;
        circuits.push({
          id: `ckt-${++n}`,
          kind: "pwm_drive",
          color,
          deviceId: dev.blueprintsId,
          roomName: dev.roomName,
          objectType: dev.objectType,
          cableNumber: dev.cableNumber,
          tbId: dev.terminalBlock?.tbId,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          homeEsp: map.homeEsp,
          homeGpio: map.homeGpio,
          remapped: map.remapped,
          pwmModule: pwm.moduleId,
          pwmChannel: pwm.channel,
          amps,
          watts,
          wireClass: color === "warm" ? "PWM_W" : "PWM_C",
          outClass: color === "warm" ? "OUT_W" : "OUT_C",
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} → ${pwm.moduleId.replace("P3-", "")} CH${pwm.channel} → ${dev.roomName} ${color} (${amps} A)`,
          trace: [
            `${map.esp32} (header pin ${map.headerPin}, GPIO ${map.gpio})`,
            `${pwm.moduleId} IN${pwm.channel} → CH${pwm.channel}-`,
            `${dev.terminalBlock?.tbId || "TB"} (${color === "warm" ? "W-" : "C-"})`,
            `${dev.blueprintsId} · ${dev.roomName} · ${color} · ${amps} A / ${watts} W`,
            "Powered by Mean Well NDR-240-24 → amp 24V+/24V-",
          ].join(" → "),
        });
      }
    } else if (dev.deviceType === "GenericSwitch") {
      for (const pin of dev.pins || []) {
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        circuits.push({
          id: `ckt-${++n}`,
          kind: "switch",
          deviceId: dev.blueprintsId,
          roomName: dev.roomName,
          objectType: dev.objectType,
          cableNumber: dev.cableNumber,
          tbId: dev.terminalBlock?.tbId,
          role: pin.role,
          signal: pin.signal,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "SW",
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} ← ${dev.roomName} ${pin.signal || pin.role}`,
          trace: [
            `${dev.blueprintsId} · ${dev.roomName} · ${pin.signal || pin.role}`,
            `${dev.terminalBlock?.tbId || "TB"}`,
            `${map.esp32} GPIO ${map.gpio} (pin ${map.headerPin})`,
          ].join(" → "),
        });
      }
    } else if (dev.deviceType === "ContactSensor") {
      for (const pin of dev.pins || []) {
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        circuits.push({
          id: `ckt-${++n}`,
          kind: "contact",
          deviceId: dev.blueprintsId,
          roomName: dev.roomName,
          objectType: dev.objectType,
          cableNumber: dev.cableNumber,
          tbId: dev.terminalBlock?.tbId,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "CONTACT",
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} ← ${dev.roomName} ${dev.objectType}`,
          trace: [
            `${dev.objectType} · ${dev.roomName}`,
            `${dev.terminalBlock?.tbId || "TB"} (NC)`,
            `${map.esp32} GPIO ${map.gpio}`,
          ].join(" → "),
        });
      }
    } else if (dev.deviceType === "OccupancySensor") {
      for (const pin of dev.pins || []) {
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        circuits.push({
          id: `ckt-${++n}`,
          kind: "mmwave",
          deviceId: dev.blueprintsId,
          roomName: dev.roomName,
          cableNumber: dev.cableNumber,
          tbId: dev.terminalBlock?.tbId,
          role: pin.role,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "MMWAVE",
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} ↔ ${dev.roomName} mmWave ${pin.role}`,
          trace: [
            `mmWave · ${dev.roomName} · ${pin.role}`,
            `${dev.terminalBlock?.tbId || "TB"}`,
            `${map.esp32} GPIO ${map.gpio}`,
          ].join(" → "),
        });
      }
    }
  }

  // Power nets
  circuits.push({
    id: "ckt-mains-24",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V → RCBO → NDR-240-24",
    trace:
      "Mains L/N/PE → ABB DS201 B16 A30 → Mean Well NDR-240-24 TB1 (FG, AC/N, AC/L)",
  });
  circuits.push({
    id: "ckt-mains-5",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V → RCBO → HDR-30-5",
    trace: "Mains L/N → ABB DS201 B16 A30 → Mean Well HDR-30-5 (AC/L, AC/N)",
  });
  circuits.push({
    id: "ckt-24v-dist",
    kind: "dc_power",
    wireClass: "V24",
    label: "NDR-240-24 → PWM amps + light 24V+",
    trace:
      "Mean Well NDR-240-24 TB2 (−V, −V, +V, +V) → HSF08P-P 24V+/24V- and WAGO 24V+",
  });
  circuits.push({
    id: "ckt-5v-dist",
    kind: "dc_power",
    wireClass: "V5",
    label: "HDR-30-5 → ESP carriers VSYS/GND",
    trace: "Mean Well HDR-30-5 (+V/−V) → each CZH-LABS carrier VSYS + GND",
  });

  return circuits;
}

/**
 * Place real-scale components inside the enclosure.
 * @param {object} wiring
 * @param {ReturnType<typeof remapGpios>} remapped
 * @param {object[]} circuits
 */
function placeComponents(wiring, remapped, circuits) {
  const cat = HARDWARE;
  const duct = 28; // slotted duct band between rails (mm)
  const railPitch = 155; // clears NDR 125.2 + duct

  // Collect active ESPs (those with remapped pins)
  const espIds = ["P3-ESP1", "P3-ESP2", "P3-ESP3", "P3-ESP4"].filter(
    (id) => (remapped.usedByEsp.get(id)?.size || 0) > 0,
  );
  // Always show at least the boards Home allocated that have devices; hide unused empty ESP4 if still empty
  const esps = espIds.map((id, i) => ({
    id,
    index: i + 1,
    gpioCount: remapped.usedByEsp.get(id).size,
    ethPort: i + 1,
  }));

  const pwms = (wiring.pwmModules || []).map((p) => {
    const chans = circuits.filter(
      (c) => c.kind === "pwm_drive" && c.pwmModule === p.id,
    );
    return {
      id: p.id,
      index: p.index,
      channelsUsed: p.channelsUsed,
      totalAmps: p.totalAmps,
      channels: chans,
    };
  });

  const tbs = (wiring.terminalBlocks || []).map((tb) => {
    const devices = (wiring.devices || []).filter(
      (d) => d.terminalBlock?.tbId === tb.tbId,
    );
    return {
      ...tb,
      devices,
      conductorCount: (tb.conductors || []).length,
      widthMm: Math.max(1, (tb.conductors || []).length) * cat.wago_2002.pitchMm,
    };
  });

  // --- Geometry ---
  // Upper shelf: UniFi + PSUs side by side
  const unifi = cat.usw_lite_8_poe.mm;
  const ndr = cat.ndr_240_24.mm;
  const hdr = cat.hdr_30_5.mm;
  const upperContentW =
    unifi.w + 12 + ndr.w + 12 + hdr.w + 20;
  const upperH = Math.max(unifi.h, ndr.h, hdr.h) + 24;

  // Electronics: one rail per ESP group (ESP + its PWM amps + related TBs)
  // Group PWM amps with the ESP that drives the most of their channels.
  const groups = [];
  for (const esp of esps) {
    const driven = pwms.filter((p) => {
      const counts = {};
      for (const ch of p.channels) {
        counts[ch.esp32] = (counts[ch.esp32] || 0) + 1;
      }
      const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      return best && best[0] === esp.id;
    });
    const relatedTbIds = new Set();
    for (const c of circuits) {
      if (c.esp32 === esp.id && c.tbId) relatedTbIds.add(c.tbId);
    }
    // Also TBs for PWM outputs driven by this ESP
    for (const p of driven) {
      for (const ch of p.channels) if (ch.tbId) relatedTbIds.add(ch.tbId);
    }
    const groupTbs = tbs.filter((t) => relatedTbIds.has(t.tbId));
    groups.push({ esp, pwms: driven, tbs: groupTbs });
  }
  // Orphan PWM (shouldn't happen) → last group
  const assignedPwm = new Set(groups.flatMap((g) => g.pwms.map((p) => p.id)));
  for (const p of pwms) {
    if (!assignedPwm.has(p.id) && groups.length) groups[groups.length - 1].pwms.push(p);
  }
  // Orphan TBs
  const assignedTb = new Set(groups.flatMap((g) => g.tbs.map((t) => t.tbId)));
  for (const t of tbs) {
    if (!assignedTb.has(t.tbId) && groups.length) groups[0].tbs.push(t);
  }

  const carrier = cat.pico_din_carrier.mm;
  const pwmMm = cat.pwm_8ch.mm;
  /** Left-side band for ESP left-column pin callouts (mm). */
  const pinCalloutMm = 175;
  /**
   * Gutter between ESP carrier right edge and the first PWM amp — holds the
   * ESP right-column (pins 21–40) callouts so they never sit under the amp face.
   */
  const espPwmGutterMm = 170;
  /**
   * Gap after each PWM amp for its CH1–8 callouts so the next amp face never
   * paints over them (same band width as the trailing pinCalloutMm).
   */
  const pwmCalloutGapMm = pinCalloutMm;
  /** Vertical drop below each WAGO slice for full rotated labels (mm). */
  const wagoLabelDropMm = 210;
  const wagoBodyH = cat.wago_2002.mm.h;
  const fieldRailPitch = wagoBodyH + wagoLabelDropMm + 28;

  let maxElecRailW = 0;
  for (const g of groups) {
    const w =
      pinCalloutMm +
      carrier.w +
      espPwmGutterMm +
      g.pwms.length * (pwmMm.w + pwmCalloutGapMm);
    maxElecRailW = Math.max(maxElecRailW, w);
  }

  // Pack every WAGO group onto dedicated field rails (never a TB×N summary bar).
  const endStopMm = 8;
  /** Gap between cable groups so neighbouring vertical label columns stay clear. */
  const groupGapMm = 14;
  /** @type {{ tbs: typeof tbs, widthMm: number }[]} */
  const fieldRails = [];
  {
    let cur = [];
    let curW = endStopMm;
    const targetW = Math.max(maxElecRailW, upperContentW, 36 * MODULE_MM);
    for (const t of tbs) {
      const need = t.widthMm + groupGapMm;
      if (cur.length && curW + need + endStopMm > targetW) {
        fieldRails.push({ tbs: cur, widthMm: curW + endStopMm });
        cur = [];
        curW = endStopMm;
      }
      cur.push(t);
      curW += need;
    }
    if (cur.length) fieldRails.push({ tbs: cur, widthMm: curW + endStopMm });
  }
  const fieldRailW = Math.max(0, ...fieldRails.map((r) => r.widthMm));

  const mainsW =
    cat.abb_ds201_b16_a30.mm.w + 16 + 54 /* inlet TB */ + 16 + 72 + 72; /* PE/N */

  const interiorWidthMm =
    Math.ceil(
      Math.max(upperContentW, maxElecRailW, fieldRailW, mainsW, 36 * MODULE_MM) /
        MODULE_MM,
    ) * MODULE_MM;
  const candidates = [36, 48, 54, 72, 84];
  const railModules =
    candidates.find((c) => c * MODULE_MM >= interiorWidthMm) ||
    Math.ceil(interiorWidthMm / MODULE_MM);
  const railWidthMm = railModules * MODULE_MM;

  const elecRails = groups.length;
  const elecH = elecRails * railPitch + 30;
  const fieldH = fieldRails.length * fieldRailPitch + 24;
  const mainsH = railPitch + 20;
  const barrierH = INSULATION_BARRIER_MM;

  const interiorHeightMm =
    upperH + duct + elecH + duct + fieldH + duct + barrierH + mainsH;
  const widthMm = railWidthMm + 2 * SIDE_MARGIN_MM;
  const heightMm = interiorHeightMm + 2 * END_MARGIN_MM;
  const depthMm = PANEL_ENCLOSURE_DEPTH_MM[3];

  const ox = SIDE_MARGIN_MM;
  const oy = END_MARGIN_MM;

  /** @type {Record<string, { x: number, y: number, label: string }>} */
  const ports = {};

  // Upper zone
  let ux = ox + 10;
  const uy = oy + 10;
  const unifiPos = { x: ux, y: uy, ...unifi, id: "P3-UNIFI" };
  ux += unifi.w + 16;
  const ndrPos = { x: ux, y: uy + (unifi.h - ndr.h) / 2, ...ndr, id: "P3-NDR240" };
  ux += ndr.w + 16;
  const hdrPos = { x: ux, y: uy + (unifi.h - hdr.h) / 2, ...hdr, id: "P3-HDR30" };

  for (let i = 0; i < 8; i++) {
    const px = unifiPos.x + 18 + i * ((unifi.w - 36) / 7);
    const py = unifiPos.y + unifi.h - 8;
    ports[`unifi-P${i + 1}`] = { x: px, y: py, label: `UniFi P${i + 1}` };
  }
  // NDR-240 TB1 bottom L→R: FG, AC/N, AC/L · TB2 top L→R: −V, −V, +V, +V
  // Port coords match screwTerminal positions in hardwareSvg.drawUpper.
  ports["ndr-PE"] = {
    x: ndrPos.x + 14,
    y: ndrPos.y + ndr.h - 14,
    label: "NDR FG (PE)",
  };
  ports["ndr-N"] = {
    x: ndrPos.x + 30,
    y: ndrPos.y + ndr.h - 14,
    label: "NDR AC/N",
  };
  ports["ndr-L"] = {
    x: ndrPos.x + 46,
    y: ndrPos.y + ndr.h - 14,
    label: "NDR AC/L",
  };
  ports["ndr--V"] = {
    x: ndrPos.x + 10,
    y: ndrPos.y + 40,
    label: "NDR -V",
  };
  ports["ndr-+V"] = {
    x: ndrPos.x + 34,
    y: ndrPos.y + 40,
    label: "NDR +V",
  };
  ports["hdr-L"] = { x: hdrPos.x + 8, y: hdrPos.y + hdr.h - 6, label: "HDR L" };
  ports["hdr-N"] = { x: hdrPos.x + 20, y: hdrPos.y + hdr.h - 6, label: "HDR N" };
  ports["hdr-+V"] = { x: hdrPos.x + 8, y: hdrPos.y + 8, label: "HDR +V" };
  ports["hdr--V"] = { x: hdrPos.x + 22, y: hdrPos.y + 8, label: "HDR -V" };

  // Electronics: ESP + PWM only (WAGO live on the field rails below)
  let elecY = oy + upperH + duct + 16;
  const placedEsps = [];
  const placedPwms = [];
  const placedTbs = [];

  for (let gi = 0; gi < groups.length; gi++) {
    const g = groups[gi];
    const railY = elecY + gi * railPitch;
    let x = ox + pinCalloutMm;

    const espPos = {
      id: g.esp.id,
      index: g.esp.index,
      ethPort: g.esp.ethPort,
      gpioCount: g.esp.gpioCount,
      x,
      y: railY,
      w: carrier.w,
      h: carrier.h,
      board: cat.esp32_p4_eth,
      carrier: cat.pico_din_carrier,
      calloutMm: pinCalloutMm,
      rightGutterMm: espPwmGutterMm,
    };
    const leftPins = cat.esp32_p4_eth.headerPins.left;
    const rightPins = cat.esp32_p4_eth.headerPins.right;
    const pitch = cat.pico_din_carrier.terminalPitchMm;
    const pinStartY = railY + 8;
    leftPins.forEach((p, i) => {
      ports[`${g.esp.id}-pin${p.pin}`] = {
        x: x + 4,
        y: pinStartY + i * pitch,
        label: `${g.esp.id} ${p.name}`,
        gpio: p.gpio,
        pin: p.pin,
      };
    });
    rightPins.forEach((p, i) => {
      ports[`${g.esp.id}-pin${p.pin}`] = {
        x: x + carrier.w - 4,
        y: pinStartY + i * pitch,
        label: `${g.esp.id} ${p.name}`,
        gpio: p.gpio,
        pin: p.pin,
      };
    });
    ports[`${g.esp.id}-rj45`] = {
      x: x + carrier.w / 2,
      y: railY + 4,
      label: `${g.esp.id} RJ45`,
    };
    ports[`${g.esp.id}-vsys`] = {
      x: x + carrier.w - 4,
      y: pinStartY + 18 * pitch,
      label: `${g.esp.id} VSYS`,
    };
    ports[`${g.esp.id}-gnd`] = {
      x: x + carrier.w - 4,
      y: pinStartY + 17 * pitch,
      label: `${g.esp.id} GND`,
    };
    placedEsps.push(espPos);
    // Right-column callouts live in this gutter; PWM starts after it.
    x += carrier.w + espPwmGutterMm;

    for (const p of g.pwms) {
      const pwmPos = {
        id: p.id,
        index: p.index,
        channels: p.channels,
        channelsUsed: p.channelsUsed,
        totalAmps: p.totalAmps,
        drivenByEsp: g.esp.id,
        x,
        y: railY + (carrier.h - pwmMm.h) / 2,
        w: pwmMm.w,
        h: pwmMm.h,
        calloutMm: pinCalloutMm,
      };
      // IN1..8 + COM on left; CH1..8 on right; V+ clear at bottom-left
      const chPitch = 5.5;
      const chStart = 28;
      ports[`${p.id}-COM`] = {
        x: x + 8,
        y: pwmPos.y + chStart,
        label: `${p.id} COM`,
      };
      for (let ch = 1; ch <= 8; ch++) {
        ports[`${p.id}-IN${ch}`] = {
          x: x + 8,
          y: pwmPos.y + chStart + ch * chPitch,
          label: `${p.id} IN${ch}`,
        };
        ports[`${p.id}-CH${ch}`] = {
          x: x + pwmMm.w - 8,
          y: pwmPos.y + chStart + ch * chPitch,
          label: `${p.id} CH${ch}-`,
        };
      }
      ports[`${p.id}-24V+`] = { x: x + 20, y: pwmPos.y + 8, label: `${p.id} 24V+` };
      ports[`${p.id}-24V-`] = { x: x + 40, y: pwmPos.y + 8, label: `${p.id} 24V-` };
      // V+ common anode — bottom-left, clear of CH7/CH8 on the right
      ports[`${p.id}-V+`] = {
        x: x + 22,
        y: pwmPos.y + pwmMm.h - 8,
        label: `${p.id} V+`,
      };
      placedPwms.push(pwmPos);
      x += pwmMm.w + pwmCalloutGapMm;
    }
  }

  // Field WAGO rails — individual 5.2 mm slices + full vertical labels
  const fieldY0 = oy + upperH + duct + elecH + duct + 12;
  for (let ri = 0; ri < fieldRails.length; ri++) {
    const rail = fieldRails[ri];
    const railY = fieldY0 + ri * fieldRailPitch;
    let tbX = ox + endStopMm;
    for (const t of rail.tbs) {
      const slices = buildWagoSlices(t, circuits);
      const tbPos = {
        id: t.tbId,
        cableNumber: t.cableNumber,
        conductors: t.conductors,
        devices: t.devices,
        slices,
        x: tbX,
        y: railY,
        w: t.widthMm,
        h: wagoBodyH,
        labelDropMm: wagoLabelDropMm,
        railIndex: ri,
      };
      slices.forEach((slice, i) => {
        const key = `${t.tbId}::${i}::${slice.label}`;
        ports[key] = {
          x: tbX + i * cat.wago_2002.pitchMm + cat.wago_2002.pitchMm / 2,
          y: railY + wagoBodyH / 2,
          label: slice.fullLabel,
        };
        const alias = `${t.tbId}-${slice.label}`;
        if (!ports[alias]) ports[alias] = ports[key];
      });
      placedTbs.push(tbPos);
      tbX += t.widthMm + groupGapMm;
    }
  }

  // Mains zone
  const mainsY =
    oy + upperH + duct + elecH + duct + fieldH + duct + barrierH + 10;
  const rcbo = {
    id: "P3-RCBO",
    x: ox + 10,
    y: mainsY,
    ...cat.abb_ds201_b16_a30.mm,
  };
  ports["rcbo-in-L"] = { x: rcbo.x + 8, y: rcbo.y + 6, label: "RCBO in L" };
  ports["rcbo-in-N"] = { x: rcbo.x + 24, y: rcbo.y + 6, label: "RCBO in N" };
  ports["rcbo-out-L"] = { x: rcbo.x + 8, y: rcbo.y + rcbo.h - 6, label: "RCBO out L" };
  ports["rcbo-out-N"] = { x: rcbo.x + 24, y: rcbo.y + rcbo.h - 6, label: "RCBO out N" };

  const inlet = {
    id: "P3-MAINS-IN",
    x: ox + 10 + rcbo.w + 20,
    y: mainsY + 10,
    w: 54,
    h: 48,
  };
  ports["mains-L"] = { x: inlet.x + 10, y: inlet.y + 12, label: "Mains L" };
  ports["mains-N"] = { x: inlet.x + 27, y: inlet.y + 12, label: "Mains N" };
  ports["mains-PE"] = { x: inlet.x + 44, y: inlet.y + 12, label: "Mains PE" };

  for (const c of circuits) {
    if (c.kind === "pwm_drive") {
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        ampIn: `${c.pwmModule}-IN${c.pwmChannel}`,
        ampOut: `${c.pwmModule}-CH${c.pwmChannel}`,
        tb: c.tbId ? `${c.tbId}-${c.color === "warm" ? "W-" : "C-"}` : null,
      };
    } else if (c.kind === "switch" || c.kind === "contact" || c.kind === "mmwave") {
      const cond = fieldConductorLabel(c);
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        tb: c.tbId && cond ? `${c.tbId}-${cond}` : null,
      };
    }
  }

  const depthCheck = {
    enclosureDepthMm: depthMm,
    mountingPlateMm: 2,
    dinRailMm: 7.5,
    deepestComponentMm: ndr.d,
    deepestComponentLabel: cat.ndr_240_24.model,
    frontDoorClearanceMm: 30,
    requiredMm: 2 + 7.5 + ndr.d + 30,
    ok: depthMm >= 2 + 7.5 + ndr.d + 30,
    seriesNote: PANEL_ENCLOSURE_SERIES[3],
  };

  const fieldZoneY = oy + upperH + duct + elecH + duct;
  const barrierY = fieldZoneY + fieldH + duct;

  return {
    enclosure: {
      widthMm,
      heightMm,
      depthMm,
      interiorWidthMm: railWidthMm,
      interiorHeightMm,
      depthCheck,
    },
    railModules,
    railWidthMm,
    usedRailMm: Math.max(maxElecRailW, fieldRailW),
    zones: {
      upper: { y: oy, heightMm: upperH, label: "Upper · networking + PSUs" },
      electronics: {
        y: oy + upperH + duct,
        heightMm: elecH,
        label: "Electronics · ESP32-P4 carriers + PWM amps",
      },
      field: {
        y: fieldZoneY,
        heightMm: fieldH,
        label: "Field terminals · WAGO 2002 (individual 5.2 mm slices)",
      },
      barrier: {
        y: barrierY,
        heightMm: barrierH,
        label: "SELV / mains insulation barrier",
      },
      mains: {
        y: barrierY + barrierH,
        heightMm: mainsH,
        label: "Mains 230 V",
      },
    },
    ductMm: duct,
    wagoLabelDropMm,
    pinCalloutMm,
    espPwmGutterMm,
    pwmCalloutGapMm,
    unifi: unifiPos,
    ndr: ndrPos,
    hdr: hdrPos,
    esps: placedEsps,
    pwms: placedPwms,
    tbs: placedTbs,
    fieldRails,
    rcbo,
    inlet,
    groups,
    ports,
  };
}

/**
 * One WAGO 2002 slice per conductor with a full human-readable vertical label.
 * Never truncated — zoom (up to 40×) is how you read the small type.
 * @param {object} tb
 * @param {object[]} circuits
 */
function buildWagoSlices(tb, circuits) {
  const devices = tb.devices || [];
  const primary = devices[0];
  const room = primary?.roomName || "";
  const cable =
    tb.cableNumber != null ? `Cable #${tb.cableNumber}` : "Cable (unnumbered)";
  const fixtureNames = devices.map((d) => {
    const kind =
      d.deviceType === "ColorTemperatureLight"
        ? d.objectType || "Light"
        : d.deviceType === "GenericSwitch"
          ? d.objectType || "Switch"
          : d.deviceType === "ContactSensor"
            ? d.objectType || "Contact"
            : d.deviceType === "OccupancySensor"
              ? "mmWave"
              : d.objectType || d.blueprintsId;
    return `${d.blueprintsId} ${kind}`;
  });
  const fixture = fixtureNames.join(" + ") || tb.tbId;

  return (tb.conductors || []).map((c, index) => {
    const role = conductorRolePlain(c.label);
    const circ = circuits.find((k) => {
      if (k.tbId !== tb.tbId) return false;
      if (c.label === "W-" && k.color === "warm") return true;
      if (c.label === "C-" && k.color === "cool") return true;
      if (c.label === "NC" && k.kind === "contact") return true;
      if (c.label === "SW_UP" && k.role === "sw-up" && !/rocker-2|2-2/.test(String(k.signal || "")))
        return true;
      if (c.label === "SW_DN" && k.role === "sw-dn" && !/rocker-2|2-2/.test(String(k.signal || "")))
        return true;
      if (c.label === "SW_UP_2" && k.role === "sw-up" && /rocker-2|2-2/.test(String(k.signal || "")))
        return true;
      if (c.label === "SW_DN_2" && k.role === "sw-dn" && /rocker-2|2-2/.test(String(k.signal || "")))
        return true;
      if (c.label === "UART_TX" && k.role === "mmwave-tx") return true;
      if (c.label === "UART_RX" && k.role === "mmwave-rx") return true;
      return false;
    });
    const amps =
      circ?.amps != null ? ` · ${circ.amps} A` : "";
    const fullLabel = room
      ? `${cable} · ${room} · ${fixture} · ${role}${amps}`
      : `${cable} · ${fixture} · ${role}${amps}`;
    return {
      index,
      label: c.label,
      role,
      fullLabel,
      housing: wagoHousingColor(c.label),
      busJumper: c.label === "24V+" || c.label === "24V+_2",
      circuitId: circ?.id || null,
      deviceIds: devices.map((d) => d.blueprintsId),
    };
  });
}

/** @param {string} label */
function conductorRolePlain(label) {
  switch (label) {
    case "24V+":
    case "24V+_2":
      return "+24 V";
    case "W-":
      return "Warm (−)";
    case "C-":
      return "Cool (−)";
    case "SW_UP":
      return "Switch UP";
    case "SW_DN":
      return "Switch DOWN";
    case "SW_UP_2":
      return "Switch 2 UP";
    case "SW_DN_2":
      return "Switch 2 DOWN";
    case "COM":
      return "COM";
    case "NC":
      return "Contact NC";
    case "3V3":
      return "+3.3 V";
    case "5V":
      return "+5 V";
    case "GND":
      return "GND";
    case "UART_TX":
      return "mmWave TX";
    case "UART_RX":
      return "mmWave RX";
    default:
      return label;
  }
}

/** WAGO housing colours by conductor role. */
function wagoHousingColor(label) {
  if (label === "24V+" || label === "24V+_2" || label === "5V" || label === "3V3") {
    return { body: "#C62828", text: "#fff" }; // red — positive DC
  }
  if (label === "GND") return { body: "#212121", text: "#fff" };
  if (label === "W-") return { body: "#FF8F00", text: "#1c1c1e" };
  if (label === "C-") return { body: "#1565C0", text: "#fff" };
  if (label.startsWith("SW_")) return { body: "#43A047", text: "#fff" };
  if (label === "NC" || label === "COM") return { body: "#8E24AA", text: "#fff" };
  if (label.startsWith("UART_")) return { body: "#00897B", text: "#fff" };
  return { body: "#B0BEC5", text: "#1c1c1e" }; // gray through
}
