/**
 * Build a real-hardware layout for Panel 3 (RS-3) from Home wiring JSON.
 *
 * Remaps provisional Home GPIOs onto Waveshare ESP32-P4-ETH header pins
 * (27 programmable GPIOs). Overflow from a full board goes to the next ESP.
 *
 * Zoning (top → bottom): light WAGO 2002 → networking/PSUs → ESP + D4184 →
 * SELV/mains barrier → 230 V only. Field UTP lands on ESP screw terminals
 * (no WAGO); rack Ethernet enters UniFi Flex Mini Port 1 from above.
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
 * Map a field circuit to the WAGO conductor label used in Home wiring JSON.
 * Only light CYKY conductors use WAGO; UTP roles are for documentation.
 * @param {object} c
 */
function fieldConductorLabel(c) {
  if (c.kind === "contact") return "NC";
  if (c.kind === "mmwave") {
    return c.role === "mmwave-tx" ? "UART_TX" : "UART_RX";
  }
  if (c.kind === "switch") {
    const sig = String(c.signal || "");
    const second = /rocker-2|2-2/.test(sig);
    if (c.role === "sw-up") return second ? "SW_UP_2" : "SW_UP";
    if (c.role === "sw-dn") return second ? "SW_DN_2" : "SW_DN";
  }
  return null;
}

/**
 * @param {object} wiring — panel-3-wiring.json
 */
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
      wagoLightCables: placement.tbs.length,
      wagoSlices: placement.tbs.reduce((n, t) => n + (t.slices?.length || 0), 0),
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
      sizeNote:
        "Panel 3 enclosure sized for Mean Well / Waveshare / D4184 / UniFi Flex Mini footprints with top-exit light WAGO (provisional).",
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
      hybridTerminations: true,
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
  /** @type {Map<string, number>} */
  const d4184IndexByKey = new Map();
  let d4184Seq = 0;

  for (const dev of devices) {
    if (dev.deviceType === "ColorTemperatureLight") {
      for (const color of ["warm", "cool"]) {
        const pin = (dev.pins || []).find((p) => p.signal === color);
        const pwm = dev.pwm?.[color];
        if (!pin || !pwm) continue;
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        d4184Seq += 1;
        const moduleId = `P3-D4184-${String(d4184Seq).padStart(2, "0")}`;
        d4184IndexByKey.set(key, d4184Seq);
        const amps = pwm.sizingAmps ?? 0.25;
        const watts = pwm.sizingWatts ?? Math.round(amps * 24 * 100) / 100;
        const colorLabel = color === "warm" ? "Warm" : "Cool";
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
          pwmModule: moduleId,
          pwmChannel: 1,
          homePwmModule: pwm.moduleId,
          homePwmChannel: pwm.channel,
          amps,
          watts,
          wireClass: color === "warm" ? "PWM_W" : "PWM_C",
          outClass: color === "warm" ? "OUT_W" : "OUT_C",
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} → ${moduleId} ${colorLabel} → ${dev.roomName} (${amps} A)`,
          trace: [
            `${map.esp32} (header pin ${map.headerPin}, GPIO ${map.gpio})`,
            `${moduleId} PWM/TRIG → OUT− (${colorLabel})`,
            `${dev.terminalBlock?.tbId || "TB"} (${color === "warm" ? "W-" : "C-"})`,
            `${dev.blueprintsId} · ${dev.roomName} · ${colorLabel} · ${amps} A / ${watts} W`,
            "Powered by Mean Well NDR-240-24 → D4184 24V+/24V−; +24 V bus at WAGO",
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
          tbId: null, // UTP lands on ESP screws — no WAGO
          role: pin.role,
          signal: pin.signal,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "SW",
          directToEsp: true,
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} ← ${dev.roomName} ${pin.signal || pin.role}`,
          trace: [
            `${dev.blueprintsId} · ${dev.roomName} · ${pin.signal || pin.role}`,
            "UTP 23–24 AWG (no WAGO) · exits panel top",
            `${map.esp32} screw terminal GPIO ${map.gpio} (pin ${map.headerPin})`,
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
          tbId: null,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "CONTACT",
          directToEsp: true,
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} ← ${dev.roomName} ${dev.objectType}`,
          trace: [
            `${dev.objectType} · ${dev.roomName}`,
            "UTP 23–24 AWG (no WAGO) · exits panel top",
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
          tbId: null,
          role: pin.role,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "MMWAVE",
          directToEsp: true,
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} ↔ ${dev.roomName} mmWave ${pin.role}`,
          trace: [
            `mmWave · ${dev.roomName} · ${pin.role}`,
            "UTP 23–24 AWG (no WAGO) · exits panel top",
            `${map.esp32} GPIO ${map.gpio}`,
          ].join(" → "),
        });
      }
    }
  }

  circuits.push({
    id: "ckt-mains-24",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V → RCBO → NDR-240-24",
    trace:
      "Mains L/N/PE (bottom entry) → ABB DS201 B16 A30 → Mean Well NDR-240-24 TB1 (FG, AC/N, AC/L)",
  });
  circuits.push({
    id: "ckt-mains-5",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V → RCBO → HDR-30-5",
    trace: "Mains L/N (bottom) → ABB DS201 B16 A30 → Mean Well HDR-30-5 (AC/L, AC/N)",
  });
  circuits.push({
    id: "ckt-24v-dist",
    kind: "dc_power",
    wireClass: "V24",
    label: "NDR-240-24 → D4184 amps + light 24V+",
    trace:
      "Mean Well NDR-240-24 TB2 (−V, −V, +V, +V) → each D4184 24V+/24V− and top-rail WAGO 24V+ jumper combs",
  });
  circuits.push({
    id: "ckt-5v-dist",
    kind: "dc_power",
    wireClass: "V5",
    label: "HDR-30-5 → ESP carriers VSYS/GND",
    trace: "Mean Well HDR-30-5 (+V/−V) → each ESP32-P4 DIN carrier VSYS + GND",
  });
  circuits.push({
    id: "ckt-eth-uplink",
    kind: "ethernet",
    wireClass: "ETH",
    label: "RS-1 Cat6A → Flex Mini Port 1 (PoE IN)",
    trace:
      "Main rack RS-1 Cat6A UTP (enters panel top) → UniFi Flex Mini Port 1 PoE IN (powers switch; no PoE out)",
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
  const duct = 24;
  const railPitch = 118; // clears compact ESP carrier 92 + D4184 face labels

  const espIds = ["P3-ESP1", "P3-ESP2", "P3-ESP3", "P3-ESP4"].filter(
    (id) => (remapped.usedByEsp.get(id)?.size || 0) > 0,
  );
  // Flex Mini: Port 1 = uplink; ESP patches start at Port 2
  const esps = espIds.map((id, i) => ({
    id,
    index: i + 1,
    gpioCount: remapped.usedByEsp.get(id).size,
    ethPort: i + 2,
  }));

  // One D4184 per pwm_drive circuit
  const pwms = circuits
    .filter((c) => c.kind === "pwm_drive")
    .map((c, i) => ({
      id: c.pwmModule,
      index: i + 1,
      channelsUsed: 1,
      totalAmps: c.amps,
      color: c.color,
      channels: [c],
      circuit: c,
      esp32: c.esp32,
      roomName: c.roomName,
      deviceId: c.deviceId,
      gpio: c.gpio,
    }));

  // WAGO only for ColorTemperatureLight CYKY cables
  const lightTbIds = new Set(
    (wiring.devices || [])
      .filter((d) => d.deviceType === "ColorTemperatureLight" && d.terminalBlock?.tbId)
      .map((d) => d.terminalBlock.tbId),
  );
  const tbs = (wiring.terminalBlocks || [])
    .filter((tb) => lightTbIds.has(tb.tbId))
    .map((tb) => {
      const devices = (wiring.devices || []).filter(
        (d) => d.terminalBlock?.tbId === tb.tbId,
      );
      // Keep only 4-core light conductors (drop any stray UTP labels if present)
      const conductors = (tb.conductors || []).filter((c) =>
        ["24V+", "24V+_2", "W-", "C-"].includes(c.label),
      );
      return {
        ...tb,
        conductors,
        devices,
        conductorCount: conductors.length,
        widthMm: Math.max(1, conductors.length) * cat.wago_2002.pitchMm,
      };
    });

  const unifi = cat.usw_flex_mini.mm;
  const ndr = cat.ndr_240_24.mm;
  const hdr = cat.hdr_30_5.mm;
  const upperContentW = unifi.w + 12 + ndr.w + 12 + hdr.w + 20;
  const upperH = Math.max(unifi.h, ndr.h, hdr.h) + 20;

  // Group D4184s with their driving ESP
  const groups = [];
  for (const esp of esps) {
    const driven = pwms.filter((p) => p.esp32 === esp.id);
    groups.push({ esp, pwms: driven });
  }
  const assignedPwm = new Set(groups.flatMap((g) => g.pwms.map((p) => p.id)));
  for (const p of pwms) {
    if (!assignedPwm.has(p.id) && groups.length) groups[groups.length - 1].pwms.push(p);
  }

  const carrier = cat.esp32_p4_din_carrier.mm;
  const d4184Mm = cat.d4184.mm;
  /** Left/right band for ESP pin callouts (mm) — wide enough for full GPIO text. */
  const pinCalloutMm = 72;
  /** Tight gap ESP → first D4184 (short GPIO wires). */
  const espPwmGutterMm = 12;
  /** Gap between adjacent D4184 modules. */
  const d4184GapMm = 3;
  /** Vertical drop above each WAGO for upward-exit labels (mm). */
  const wagoLabelDropMm = 200;
  const wagoBodyH = cat.wago_2002.mm.h;
  const fieldRailPitch = wagoBodyH + wagoLabelDropMm + 20;

  // D4184 bank: 2-row grid beside each ESP
  function bankSize(count) {
    if (count <= 0) return { w: 0, h: 0, cols: 0, rows: 0 };
    const cols = Math.ceil(count / 2);
    const rows = Math.min(2, count);
    const w = cols * (d4184Mm.w + d4184GapMm) - d4184GapMm;
    const h = rows * (d4184Mm.h + d4184GapMm) - d4184GapMm;
    return { w, h, cols, rows };
  }

  let maxElecRailW = 0;
  for (const g of groups) {
    const bank = bankSize(g.pwms.length);
    const w = pinCalloutMm + carrier.w + espPwmGutterMm + bank.w + pinCalloutMm;
    maxElecRailW = Math.max(maxElecRailW, w);
  }

  const endStopMm = 8;
  const groupGapMm = 10;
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
    cat.abb_ds201_b16_a30.mm.w + 16 + 54 /* inlet TB */ + 16 + 72 + 72;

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
  const bankHeights = groups.map((g) => bankSize(g.pwms.length).h);
  const elecRowH = Math.max(carrier.h, ...bankHeights, 92) + 18;
  const elecH = elecRails * Math.max(railPitch, elecRowH) + 20;
  const fieldH = fieldRails.length * fieldRailPitch + 16;
  const mainsH = Math.max(railPitch, cat.abb_ds201_b16_a30.mm.h + 24);
  const barrierH = INSULATION_BARRIER_MM;

  // TOP → BOTTOM: field (WAGO) · upper (Flex Mini + PSUs) · electronics · barrier · mains
  const interiorHeightMm =
    fieldH + duct + upperH + duct + elecH + duct + barrierH + mainsH;
  const widthMm = railWidthMm + 2 * SIDE_MARGIN_MM;
  const heightMm = interiorHeightMm + 2 * END_MARGIN_MM;
  const depthMm = PANEL_ENCLOSURE_DEPTH_MM[3];

  const ox = SIDE_MARGIN_MM;
  const oy = END_MARGIN_MM;

  /** @type {Record<string, { x: number, y: number, label: string }>} */
  const ports = {};

  // --- TOP: light WAGO rails (labels hang upward / above the rail) ---
  const fieldY0 = oy + 12;
  const placedTbs = [];
  for (let ri = 0; ri < fieldRails.length; ri++) {
    const rail = fieldRails[ri];
    // Body sits below the label band so labels exit toward the ceiling
    const railY = fieldY0 + ri * fieldRailPitch + wagoLabelDropMm;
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
        labelDirection: "up",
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

  // --- Upper: Flex Mini + PSUs ---
  const upperY = oy + fieldH + duct + 10;
  let ux = ox + 10;
  const unifiPos = { x: ux, y: upperY, ...unifi, id: "P3-UNIFI" };
  ux += unifi.w + 16;
  const ndrPos = {
    x: ux,
    y: upperY + (unifi.h - ndr.h) / 2,
    ...ndr,
    id: "P3-NDR240",
  };
  ux += ndr.w + 16;
  const hdrPos = {
    x: ux,
    y: upperY + (unifi.h - hdr.h) / 2,
    ...hdr,
    id: "P3-HDR30",
  };

  // Flex Mini 5 ports — to-scale RJ45 across the bottom face
  const portPitch = (unifi.w - 20) / 4;
  for (let i = 0; i < 5; i++) {
    const px = unifiPos.x + 10 + i * portPitch;
    const py = unifiPos.y + unifi.h - 8;
    const role =
      i === 0
        ? "PoE IN · uplink from RS-1"
        : i <= esps.length
          ? `ESP32-P4 #${i}`
          : "Spare";
    ports[`unifi-P${i + 1}`] = {
      x: px,
      y: py,
      label: `Flex Mini P${i + 1} · ${role}`,
    };
  }
  // Ceiling entry for rack uplink — top of enclosure (above WAGO), drops to P1
  ports["eth-uplink-entry"] = {
    x: unifiPos.x + 10,
    y: oy + 2,
    label: "Cat6A from RS-1 (top entry → Flex Mini P1 PoE IN)",
  };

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

  // --- Electronics: ESP + D4184 banks ---
  let elecY = oy + fieldH + duct + upperH + duct + 12;
  const placedEsps = [];
  const placedPwms = [];
  const rowPitch = Math.max(railPitch, elecRowH);

  for (let gi = 0; gi < groups.length; gi++) {
    const g = groups[gi];
    const railY = elecY + gi * rowPitch;
    let x = ox + pinCalloutMm;
    const bank = bankSize(g.pwms.length);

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
      carrier: cat.esp32_p4_din_carrier,
      calloutMm: pinCalloutMm,
      rightGutterMm: espPwmGutterMm,
    };
    const leftPins = cat.esp32_p4_eth.headerPins.left;
    const rightPins = cat.esp32_p4_eth.headerPins.right;
    const pitch = cat.esp32_p4_din_carrier.terminalPitchMm;
    const pinStartY = railY + 6;
    leftPins.forEach((p, i) => {
      ports[`${g.esp.id}-pin${p.pin}`] = {
        x: x + 3,
        y: pinStartY + i * pitch,
        label: `${g.esp.id} ${p.name}`,
        gpio: p.gpio,
        pin: p.pin,
      };
    });
    rightPins.forEach((p, i) => {
      ports[`${g.esp.id}-pin${p.pin}`] = {
        x: x + carrier.w - 3,
        y: pinStartY + i * pitch,
        label: `${g.esp.id} ${p.name}`,
        gpio: p.gpio,
        pin: p.pin,
      };
    });
    ports[`${g.esp.id}-rj45`] = {
      x: x + carrier.w / 2,
      y: railY + 3,
      label: `${g.esp.id} RJ45`,
    };
    ports[`${g.esp.id}-vsys`] = {
      x: x + carrier.w - 3,
      y: pinStartY + 18 * pitch,
      label: `${g.esp.id} VSYS`,
    };
    ports[`${g.esp.id}-gnd`] = {
      x: x + carrier.w - 3,
      y: pinStartY + 17 * pitch,
      label: `${g.esp.id} GND`,
    };
    // Ceiling exit stub for UTP field wires from this ESP
    ports[`${g.esp.id}-utp-exit`] = {
      x: x + carrier.w / 2,
      y: oy + 4,
      label: `${g.esp.id} UTP field (top exit)`,
    };
    placedEsps.push(espPos);
    x += carrier.w + espPwmGutterMm;

    // Place D4184 in 2-row grid
    const cols = bank.cols || 1;
    g.pwms.forEach((p, pi) => {
      const col = Math.floor(pi / 2);
      const row = pi % 2;
      const mx = x + col * (d4184Mm.w + d4184GapMm);
      const my =
        railY +
        (carrier.h - bank.h) / 2 +
        row * (d4184Mm.h + d4184GapMm);
      const circ = p.circuit;
      const colorLabel = circ.color === "warm" ? "Warm" : "Cool";
      const pwmPos = {
        id: p.id,
        index: p.index,
        channels: p.channels,
        channelsUsed: 1,
        totalAmps: p.totalAmps,
        color: circ.color,
        roomName: circ.roomName,
        deviceId: circ.deviceId,
        gpio: circ.gpio,
        drivenByEsp: g.esp.id,
        x: mx,
        y: my,
        w: d4184Mm.w,
        h: d4184Mm.h,
        pcb: cat.d4184.pcbMm,
        label: `${circ.roomName} · ${colorLabel}`,
      };
      // 5 terminals: PWM+GND left, 24V+/24V− top, OUT− right
      ports[`${p.id}-PWM`] = {
        x: mx + 3,
        y: my + 12,
        label: `${p.id} PWM/TRIG · GPIO ${circ.gpio}`,
      };
      ports[`${p.id}-GND`] = {
        x: mx + 3,
        y: my + 28,
        label: `${p.id} GND`,
      };
      ports[`${p.id}-24V+`] = {
        x: mx + d4184Mm.w / 2 - 4,
        y: my + 4,
        label: `${p.id} 24V+`,
      };
      ports[`${p.id}-24V-`] = {
        x: mx + d4184Mm.w / 2 + 4,
        y: my + 4,
        label: `${p.id} 24V−`,
      };
      ports[`${p.id}-OUT-`] = {
        x: mx + d4184Mm.w - 3,
        y: my + d4184Mm.h / 2,
        label: `${p.id} OUT− · ${circ.roomName} ${colorLabel}`,
      };
      placedPwms.push(pwmPos);
    });
  }

  // --- Mains (BOTTOM only) ---
  const mainsY =
    oy + fieldH + duct + upperH + duct + elecH + duct + barrierH + 10;
  const rcbo = {
    id: "P3-RCBO",
    x: ox + 10,
    y: mainsY,
    ...cat.abb_ds201_b16_a30.mm,
  };
  ports["rcbo-in-L"] = { x: rcbo.x + 8, y: rcbo.y + 6, label: "RCBO in L" };
  ports["rcbo-in-N"] = { x: rcbo.x + 24, y: rcbo.y + 6, label: "RCBO in N" };
  ports["rcbo-out-L"] = {
    x: rcbo.x + 8,
    y: rcbo.y + rcbo.h - 6,
    label: "RCBO out L",
  };
  ports["rcbo-out-N"] = {
    x: rcbo.x + 24,
    y: rcbo.y + rcbo.h - 6,
    label: "RCBO out N",
  };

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
        ampIn: `${c.pwmModule}-PWM`,
        ampGnd: `${c.pwmModule}-GND`,
        ampOut: `${c.pwmModule}-OUT-`,
        tb: c.tbId ? `${c.tbId}-${c.color === "warm" ? "W-" : "C-"}` : null,
      };
    } else if (c.kind === "switch" || c.kind === "contact" || c.kind === "mmwave") {
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        tb: null,
        ceiling: `${c.esp32}-utp-exit`,
      };
    } else if (c.id === "ckt-eth-uplink") {
      c.ports = {
        entry: "eth-uplink-entry",
        switch: "unifi-P1",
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

  const fieldZoneY = oy;
  const upperZoneY = oy + fieldH + duct;
  const elecZoneY = upperZoneY + upperH + duct;
  const barrierY = elecZoneY + elecH + duct;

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
      field: {
        y: fieldZoneY,
        heightMm: fieldH,
        label: "TOP · WAGO 2002 light CYKY only (upward exit)",
      },
      upper: {
        y: upperZoneY,
        heightMm: upperH,
        label: "Networking + PSUs · UniFi Flex Mini + Mean Well",
      },
      electronics: {
        y: elecZoneY,
        heightMm: elecH,
        label: "Electronics · ESP32-P4 carriers + D4184 1-ch amps",
      },
      barrier: {
        y: barrierY,
        heightMm: barrierH,
        label: "SELV / mains insulation barrier",
      },
      mains: {
        y: barrierY + barrierH,
        heightMm: mainsH,
        label: "BOTTOM · Mains 230 V only",
      },
    },
    ductMm: duct,
    wagoLabelDropMm,
    pinCalloutMm,
    espPwmGutterMm,
    pwmCalloutGapMm: d4184GapMm,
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
 * One WAGO 2002 slice per light conductor with a full human-readable label.
 * Labels hang upward (toward ceiling exit) — never truncated.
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
    const kind = d.objectType || "Light";
    return `${d.blueprintsId} ${kind}`;
  });
  const fixture = fixtureNames.join(" + ") || tb.tbId;

  return (tb.conductors || []).map((c, index) => {
    const role = conductorRolePlain(c.label);
    const circ = circuits.find((k) => {
      if (k.tbId !== tb.tbId) return false;
      if (c.label === "W-" && k.color === "warm") return true;
      if (c.label === "C-" && k.color === "cool") return true;
      return false;
    });
    const amps = circ?.amps != null ? ` · ${circ.amps} A` : "";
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
    default:
      return label;
  }
}

/** WAGO housing colours by conductor role. */
function wagoHousingColor(label) {
  if (label === "24V+" || label === "24V+_2") {
    return { body: "#C62828", text: "#fff" };
  }
  if (label === "W-") return { body: "#FF8F00", text: "#1c1c1e" };
  if (label === "C-") return { body: "#1565C0", text: "#fff" };
  return { body: "#B0BEC5", text: "#1c1c1e" };
}
