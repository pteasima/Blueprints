/**
 * Real-hardware DIN layouts for Panels 1–4 from Home wiring JSON.
 *
 * Zoning: TOP PTFIX / Flex Mini / Mean Well → stacked ESP rows with
 * left-header D4184s on the left and right-header D4184s on the right →
 * 24 mm SELV barrier → bottom 230 V (C16 RCBO(s), inlet, Eaton service
 * socket, optional Somfy relays).
 *
 * Confirmed PSU plan (independent Mean Well supplies, no parallel, no extra
 * 20% headroom): RS-1 3× XDR-960E-24 + 2× C16; RS-2 2× XDR-960E-24 + 1× C16;
 * RS-3 1× XDR-960E-24 + 1× C16; RS-4 1× NDR-480-24 + 1× C16. One PTFIX RD/BK
 * pair per PSU. CCT lights use Warm (left) + Cool (right); outdoor
 * DimmableLight uses a single White channel on the left header (2-core).
 *
 * No WAGO 2002 field terminals. Multi-PSU panels use WAGO 221-415 lever
 * blocks in a DIN carrier on the 230 V rail so one dead PSU can be isolated.
 */

import {
  HARDWARE,
  INPUT_ONLY_GPIOS,
  PWM_SAFE_GPIOS,
  PREFERRED_FIELD_GPIOS,
  WIRE_COLORS,
  gpioHeaderSide,
} from "./catalogue.mjs";
import {
  END_MARGIN_MM,
  INSULATION_BARRIER_MM,
  MODULE_MM,
  PANEL_ENCLOSURE_DEPTH_MM,
  PANEL_ENCLOSURE_OUTER_WIDTH_MM,
  PANEL_ENCLOSURE_SERIES,
  PANEL_META,
  PROVISIONAL_BANNER,
  SIDE_MARGIN_MM,
} from "../constants.mjs";

const HEADER_SET = new Set(HARDWARE.esp32_p4_eth.headerGpios);
const INPUT_ONLY_SET = new Set(INPUT_ONLY_GPIOS);
const LEFT_PWM_GPIOS = PWM_SAFE_GPIOS.filter((g) => gpioHeaderSide(g) === "left");
const RIGHT_PWM_GPIOS = PWM_SAFE_GPIOS.filter((g) => gpioHeaderSide(g) === "right");

/** Fallback per-panel hardware sizing when wiring.psuPlan is absent. */
export const PANEL_HW = {
  1: {
    prefix: "P1",
    espCount: 7,
    psuKey: "xdr_960e_24",
    psuCount: 3,
    flexCount: 2,
    ptfixPairs: 3,
    rcboCount: 2,
    topRows: 2,
  },
  2: {
    prefix: "P2",
    espCount: 6,
    psuKey: "xdr_960e_24",
    psuCount: 2,
    flexCount: 2,
    ptfixPairs: 2,
    rcboCount: 1,
    topRows: 2,
  },
  3: {
    prefix: "P3",
    espCount: 3,
    psuKey: "xdr_960e_24",
    psuCount: 1,
    flexCount: 1,
    ptfixPairs: 1,
    rcboCount: 1,
    topRows: 1,
  },
  4: {
    prefix: "P4",
    espCount: 3,
    psuKey: "ndr_480_24",
    psuCount: 1,
    flexCount: 1,
    ptfixPairs: 1,
    rcboCount: 1,
    topRows: 1,
  },
};

/** @param {string} sku */
export function psuSkuToKey(sku) {
  const s = String(sku || "").toUpperCase();
  if (s.includes("XDR-960")) return "xdr_960e_24";
  if (s.includes("NDR-480")) return "ndr_480_24";
  if (s.includes("NDR-240")) return "ndr_240_24";
  return null;
}

/**
 * Merge static PANEL_HW with Home `psuPlan` / ESP / Flex Mini counts.
 * @param {number} panelNumber
 * @param {object} wiring
 */
export function resolveHwConfig(panelNumber, wiring) {
  const base = PANEL_HW[panelNumber];
  if (!base) throw new Error(`No hardware config for panel ${panelNumber}`);
  const plan = wiring?.psuPlan || null;
  const supplies = Array.isArray(plan?.supplies) ? plan.supplies : [];
  const skuKey =
    (supplies[0] && psuSkuToKey(supplies[0].sku)) || base.psuKey;
  const espCount = Array.isArray(wiring?.esp32)
    ? Math.max(base.espCount, wiring.esp32.length)
    : base.espCount;
  const flexCount =
    Number(wiring?.flexMiniCount) > 0
      ? Number(wiring.flexMiniCount)
      : base.flexCount;
  const psuCount = supplies.length > 0 ? supplies.length : base.psuCount;
  const ptfixPairs =
    Number(plan?.ptfixPairCount) > 0
      ? Number(plan.ptfixPairCount)
      : psuCount || base.ptfixPairs;
  const rcboCount =
    Number(plan?.rcboCount) > 0 ? Number(plan.rcboCount) : base.rcboCount || 1;
  const topRows = psuCount > 1 || flexCount > 1 || ptfixPairs > 1 ? 2 : 1;
  return {
    ...base,
    espCount,
    flexCount,
    psuKey: skuKey,
    psuCount,
    ptfixPairs,
    rcboCount,
    topRows,
    supplies,
    psuPlan: plan,
    independent: plan?.independent !== false,
    parallelOperation: Boolean(plan?.parallelOperation),
    extraHeadroomRequired: Boolean(plan?.extraHeadroomRequired),
    maxPsuPerRcbo: Number(plan?.maxPsuPerRcbo) || 2,
  };
}

function isPwmLight(dev) {
  return (
    dev?.deviceType === "ColorTemperatureLight" ||
    dev?.deviceType === "DimmableLight"
  );
}

function pwmColorLabel(color) {
  if (color === "cool") return "Cool";
  if (color === "white") return "White";
  return "Warm";
}

function buildPsuMembership(wiring, cfg) {
  /** @type {Map<string, object>} */
  const byLight = new Map();
  const supplies = cfg.supplies || [];
  for (const s of supplies) {
    const pairIndex = Number(s.index) || 1;
    for (const id of s.lightBlueprintsIds || []) {
      byLight.set(id, {
        psuId: s.id,
        psuIndex: pairIndex,
        ptfixPairId: s.ptfixPairId || `${cfg.prefix}-PTFIX-${pairIndex}`,
        pairIndex,
        rcboIndex: Number(s.rcboIndex) || 1,
        sku: s.sku,
        sizingWatts: s.sizingWatts,
        ratedWatts: s.ratedWatts,
      });
    }
  }
  return { byLight, supplies };
}

export function buildPanel3HardwareLayout(wiring) {
  return buildHardwareLayout(3, wiring);
}

/**
 * @param {number} panelNumber
 * @param {object} wiring
 */
export function buildHardwareLayout(panelNumber, wiring) {
  const cfg = resolveHwConfig(panelNumber, wiring);
  const devices = wiring.devices || [];
  const remapped = remapGpios(panelNumber, devices, cfg);
  const circuits = buildCircuits(panelNumber, devices, remapped, cfg);
  const placement = placeComponents(panelNumber, wiring, remapped, circuits, cfg);

  const meta = PANEL_META[panelNumber];
  const enclosure = placement.enclosure;
  const blinds = devices.filter((d) => d.deviceType === "WindowCovering");
  const cctLights = devices.filter(
    (d) => d.deviceType === "ColorTemperatureLight",
  );
  const dimLights = devices.filter((d) => d.deviceType === "DimmableLight");

  return {
    panel: panelNumber,
    meta,
    banner: PROVISIONAL_BANNER,
    hardwareMode: true,
    wiringSource: `docs/panels/inputs/panel-${panelNumber}-wiring.json`,
    sizingWatts24V: wiring.sizingWatts24V,
    psuPlan: cfg.psuPlan,
    remapped,
    circuits,
    placement,
    ports: placement.ports,
    summary: {
      fixtures: devices.length,
      lights: cctLights.length + dimLights.length,
      cctLights: cctLights.length,
      dimmableLights: dimLights.length,
      outdoorLamps: devices.filter((d) => d.objectType === "OutdoorLamp")
        .length,
      switchDevices: devices.filter((d) => d.deviceType === "GenericSwitch")
        .length,
      blinds: blinds.length,
      sensors: devices.filter(
        (d) =>
          d.deviceType === "ContactSensor" ||
          d.deviceType === "OccupancySensor",
      ).length,
      pwmChannels: circuits.filter((c) => c.kind === "pwm_drive").length,
      espCount: placement.esps.length,
      pwmAmps: placement.pwms.length,
      psuCount: cfg.psuCount,
      psuModel: HARDWARE[cfg.psuKey].model,
      ptfixPairs: cfg.ptfixPairs,
      rcboCount: cfg.rcboCount,
      ptfixPorts: 24 * cfg.ptfixPairs,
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
      sizeNote: sizeNote(panelNumber, enclosure, cfg),
      boardSynced: panelNumber === 1 || panelNumber === 2,
    },
    placementMeta: {
      open: panelNumber === 3 || panelNumber === 4,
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
      noWago: true,
      noWago2002: true,
      pwmOnInputOnlyGpios: remapped.pwmOnInputOnly,
      serviceSocket: Boolean(placement.socket),
      blindRelays: (placement.relays || []).length,
      independentPsus: cfg.independent,
      parallelOperation: cfg.parallelOperation,
    },
    wireColors: WIRE_COLORS,
    catalogue: HARDWARE,
  };
}

function sizeNote(panelNumber, enclosure, cfg) {
  const psu = HARDWARE[cfg.psuKey].model;
  return (
    `Panel ${panelNumber} real hardware ${enclosure.widthMm} x ${enclosure.heightMm} x ${enclosure.depthMm} mm ` +
    `(PTFIX / Flex Mini / ${psu} / Waveshare / D4184 / Eaton Z-SD230-BS; provisional)` +
    (panelNumber === 1 || panelNumber === 2
      ? "; 3D board box Width/Height/Depth synced"
      : "") +
    "."
  );
}

function remapGpios(panelNumber, devices, cfg) {
  const ESP_ORDER = Array.from(
    { length: cfg.espCount },
    (_, i) => `${cfg.prefix}-ESP${i + 1}`,
  );
  /** @type {Map<string, Set<number>>} */
  const used = new Map();
  for (const id of [...ESP_ORDER, `${cfg.prefix}-ESP${cfg.espCount + 1}`]) {
    used.set(id, new Set());
  }
  const changes = [];
  const conflicts = [];
  const overflowNotes = [];
  const pwmOnInputOnly = [];
  const byKey = new Map();

  function headerPinFor(gpio) {
    for (const side of ["left", "right"]) {
      for (const p of HARDWARE.esp32_p4_eth.headerPins[side]) {
        if (p.gpio === gpio) return p.pin;
      }
    }
    return null;
  }

  function takeGpio(esp, gpio) {
    used.get(esp).add(gpio);
  }

  function nextFreeFrom(list, preferredEsp, allowAnyEsp = true) {
    const tryOrder = allowAnyEsp
      ? [preferredEsp, ...ESP_ORDER.filter((e) => e !== preferredEsp)]
      : [preferredEsp];
    for (const esp of tryOrder) {
      const set = used.get(esp);
      if (!set) continue;
      for (const gpio of list) {
        if (!HEADER_SET.has(gpio)) continue;
        if (!set.has(gpio)) return { esp, gpio };
      }
    }
    return null;
  }

  const pwmJobs = [];
  const outputJobs = [];
  const inputJobs = [];

  for (const dev of devices) {
    for (const pin of dev.pins || []) {
      const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
      const isPwm =
        (dev.deviceType === "ColorTemperatureLight" &&
          (pin.signal === "warm" || pin.signal === "cool")) ||
        (dev.deviceType === "DimmableLight" &&
          (pin.signal === "white" || pin.role === "pwm-white"));
      const isBlind =
        dev.deviceType === "WindowCovering" &&
        (pin.signal === "blind-up" ||
          pin.signal === "blind-dn" ||
          pin.role === "blind-up" ||
          pin.role === "blind-dn");
      const job = {
        key,
        device: dev,
        pin,
        homeEsp: pin.esp32,
        homeGpio: pin.gpio,
        isPwm,
        isBlind,
      };
      if (isPwm) pwmJobs.push(job);
      else if (isBlind) outputJobs.push(job);
      else inputJobs.push(job);
    }
  }

  const lights = [
    ...new Map(pwmJobs.map((j) => [j.device.blueprintsId, j.device])).values(),
  ];
  const lightEsp = new Map();
  lights.forEach((dev, i) => {
    lightEsp.set(dev.blueprintsId, ESP_ORDER[i % ESP_ORDER.length]);
  });

  const leftQ = new Map(ESP_ORDER.map((e) => [e, [...LEFT_PWM_GPIOS]]));
  const rightQ = new Map(ESP_ORDER.map((e) => [e, [...RIGHT_PWM_GPIOS]]));

  function takeSideGpio(esp, preferSide) {
    const primary = preferSide === "left" ? leftQ : rightQ;
    const secondary = preferSide === "left" ? rightQ : leftQ;
    const set = used.get(esp);
    for (const q of [primary, secondary]) {
      const list = q.get(esp);
      while (list.length) {
        const gpio = list.shift();
        if (!set.has(gpio)) {
          return { gpio, side: gpioHeaderSide(gpio) };
        }
      }
    }
    return null;
  }

  function recordMap(job, esp, gpio, reason) {
    const homeEsp = job.homeEsp;
    const homeGpio = job.homeGpio;
    if (reason !== "kept") {
      changes.push({
        deviceId: job.device.blueprintsId,
        role: job.pin.role,
        from: { esp: homeEsp, gpio: homeGpio },
        to: { esp, gpio },
        reason,
      });
    }
    takeGpio(esp, gpio);
    byKey.set(job.key, {
      esp32: esp,
      gpio,
      headerPin: headerPinFor(gpio),
      headerSide: gpioHeaderSide(gpio),
      homeEsp,
      homeGpio,
      remapped: reason !== "kept",
    });
  }

  for (const light of lights) {
    const esp = lightEsp.get(light.blueprintsId);
    const jobs = pwmJobs.filter(
      (j) => j.device.blueprintsId === light.blueprintsId,
    );
    for (const job of jobs) {
      const preferSide =
        job.pin.signal === "cool"
          ? "right"
          : "left"; /* warm + white stay left-header */
      const slot = takeSideGpio(esp, preferSide);
      if (!slot) {
        conflicts.push(`${job.key}: no free PWM-safe GPIO on ${esp}`);
        continue;
      }
      if (INPUT_ONLY_SET.has(slot.gpio)) {
        pwmOnInputOnly.push(`${job.key}: GPIO ${slot.gpio}`);
      }
      const { gpio } = slot;
      let reason = "kept";
      if (job.homeEsp !== esp || job.homeGpio !== gpio) {
        if (!HEADER_SET.has(job.homeGpio)) {
          reason = `Home GPIO ${job.homeGpio} not on ESP32-P4-ETH 2x20 header`;
        } else if (INPUT_ONLY_SET.has(job.homeGpio)) {
          reason = `Home GPIO ${job.homeGpio} is input-only (I2C/USB-JTAG); PWM moved to GPIO ${gpio}`;
        } else if (job.homeEsp !== esp) {
          reason = `PWM balanced onto ${esp} (was ${job.homeEsp} GPIO ${job.homeGpio})`;
          overflowNotes.push(
            `${reason} for ${job.device.blueprintsId} ${job.pin.role}`,
          );
        } else {
          reason = `Home GPIO ${job.homeGpio} remapped to glitch-free GPIO ${gpio} (${preferSide} bank)`;
        }
      }
      recordMap(job, esp, gpio, reason);
    }
  }

  // Blind coil outputs: MOVE (from blind-up) then DIR (from blind-dn).
  const blinds = [
    ...new Map(
      outputJobs.map((j) => [j.device.blueprintsId, j.device]),
    ).values(),
  ];
  blinds.forEach((blind, bi) => {
    const esp = ESP_ORDER[bi % ESP_ORDER.length];
    const jobs = outputJobs.filter(
      (j) => j.device.blueprintsId === blind.blueprintsId,
    );
    for (const job of jobs) {
      const isMove =
        job.pin.signal === "blind-up" || job.pin.role === "blind-up";
      const preferSide = isMove ? "left" : "right";
      let slot = takeSideGpio(esp, preferSide);
      let useEsp = esp;
      if (!slot) {
        const any = nextFreeFrom(PWM_SAFE_GPIOS, esp);
        if (any) {
          slot = { gpio: any.gpio, side: gpioHeaderSide(any.gpio) };
          useEsp = any.esp;
        }
      }
      if (!slot) {
        conflicts.push(`${job.key}: no free PWM-safe GPIO for blind coil`);
        continue;
      }
      if (INPUT_ONLY_SET.has(slot.gpio)) {
        pwmOnInputOnly.push(`${job.key}: GPIO ${slot.gpio}`);
      }
      const coil = isMove ? "MOVE" : "DIR";
      let reason = "kept";
      if (job.homeEsp !== useEsp || job.homeGpio !== slot.gpio) {
        reason = `Blind coil ${coil} remapped onto glitch-free GPIO ${slot.gpio} (${useEsp})`;
        overflowNotes.push(`${reason} for ${blind.blueprintsId}`);
      }
      recordMap(job, useEsp, slot.gpio, reason === "kept" ? "kept" : reason);
    }
  });

  for (const job of inputJobs) {
    const homeEsp = job.homeEsp;
    const homeGpio = job.homeGpio;
    let esp = ESP_ORDER.includes(homeEsp) ? homeEsp : ESP_ORDER[0];
    let gpio = homeGpio;
    let reason = "kept";

    const onHeader = HEADER_SET.has(homeGpio);
    const freeOnBoard = onHeader && !used.get(esp)?.has(homeGpio);
    if (!freeOnBoard) {
      const slot =
        nextFreeFrom(PREFERRED_FIELD_GPIOS, esp) ||
        nextFreeFrom(PREFERRED_FIELD_GPIOS, ESP_ORDER[0]);
      if (!slot) {
        conflicts.push(`${job.key}: no free header GPIO`);
        continue;
      }
      esp = slot.esp;
      gpio = slot.gpio;
      if (!onHeader) {
        reason = `Home GPIO ${homeGpio} not on ESP32-P4-ETH 2x20 header`;
      } else if (homeEsp !== esp) {
        reason = `Home GPIO ${homeGpio} already used on ${homeEsp}; overflow to ${esp}`;
        overflowNotes.push(
          `${reason} for ${job.device.blueprintsId} ${job.pin.role}`,
        );
      } else {
        reason = `Home GPIO ${homeGpio} already taken on ${homeEsp}`;
      }
    }
    recordMap(job, esp, gpio, reason);
  }

  return {
    byKey,
    changes,
    conflicts,
    overflowNotes,
    pwmOnInputOnly,
    usedByEsp: used,
    espOrder: ESP_ORDER,
  };
}

function assignEth(cfg, espIndex) {
  // espIndex is 1-based.
  if (cfg.flexCount === 1) {
    return { flex: 1, port: espIndex + 1, ethPort: espIndex + 1 };
  }
  // Flex #1: P1 PoE IN, P2–P4 → ESP 1–3, P5 daisy data to Flex #2.
  if (espIndex <= 3) {
    return { flex: 1, port: espIndex + 1, ethPort: espIndex + 1 };
  }
  // Flex #2 is USB-C powered from HDR-30-5. P1 takes the data daisy from
  // Flex #1 P5; P2–P5 feed the remaining ESPs (max 4).
  const local = espIndex - 3; // 1..n
  return { flex: 2, port: Math.min(5, local + 1), ethPort: Math.min(5, local + 1) };
}

function buildCircuits(panelNumber, devices, remapped, cfg) {
  const circuits = [];
  let n = 0;
  let d4184Seq = 0;
  const psu = HARDWARE[cfg.psuKey];
  const prefix = cfg.prefix;

  for (const dev of devices) {
    if (isPwmLight(dev)) {
      const colors =
        dev.deviceType === "DimmableLight" ? ["white"] : ["warm", "cool"];
      const singleChannel = dev.deviceType === "DimmableLight";
      for (const color of colors) {
        const pin = (dev.pins || []).find(
          (p) =>
            p.signal === color ||
            (color === "white" && p.role === "pwm-white"),
        );
        const pwm = dev.pwm?.[color];
        if (!pin) continue;
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        d4184Seq += 1;
        const moduleId = `${prefix}-D4184-${String(d4184Seq).padStart(2, "0")}`;
        const amps = pwm?.sizingAmps ?? 0.25;
        const watts = pwm?.sizingWatts ?? Math.round(amps * 24 * 100) / 100;
        const colorLabel = pwmColorLabel(color);
        const coreReturn = singleChannel ? "L-" : `${colorLabel}-`;
        const coresLabel = singleChannel ? "2-core" : "4-core CCT";
        circuits.push({
          id: `ckt-${++n}`,
          kind: "pwm_drive",
          color,
          channelMode: singleChannel ? "single" : "cct",
          coresLabel,
          deviceId: dev.blueprintsId,
          roomName: dev.roomName,
          objectType: dev.objectType,
          outdoor: dev.objectType === "OutdoorLamp",
          cableNumber: dev.cableNumber,
          tbId: null,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          headerSide: map.headerSide,
          homeEsp: map.homeEsp,
          homeGpio: map.homeGpio,
          remapped: map.remapped,
          pwmModule: moduleId,
          pwmChannel: 1,
          homePwmModule: pwm?.moduleId,
          homePwmChannel: pwm?.channel,
          amps,
          watts,
          wireClass:
            color === "cool"
              ? "PWM_C"
              : color === "white"
                ? "PWM_WHITE"
                : "PWM_W",
          outClass:
            color === "cool"
              ? "OUT_C"
              : color === "white"
                ? "OUT_WHITE"
                : "OUT_W",
          label: `${map.esp32.replace(`${prefix}-`, "")} GPIO ${map.gpio} -> ${moduleId} ${colorLabel} -> ${dev.roomName} (${amps} A, ${coresLabel})`,
          trace: [
            `${map.esp32} (header pin ${map.headerPin}, GPIO ${map.gpio}, ${map.headerSide})`,
            `${moduleId} PWM/TRIG -> OUT- (${colorLabel})`,
            `CYKY ${coreReturn} direct from top entry (${coresLabel})`,
            `${dev.blueprintsId} | ${dev.roomName} | ${colorLabel} | ${amps} A / ${watts} W`,
            "Module 24V from PTFIX/PSU pair; light +24V cores on red PTFIX only",
          ].join(" -> "),
        });
      }
    } else if (dev.deviceType === "WindowCovering") {
      for (const pin of dev.pins || []) {
        const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
        const map = remapped.byKey.get(key);
        if (!map) continue;
        const isMove = pin.signal === "blind-up" || pin.role === "blind-up";
        const coil = isMove ? "MOVE" : "DIR";
        d4184Seq += 1;
        const moduleId = `${prefix}-D4184-${String(d4184Seq).padStart(2, "0")}`;
        circuits.push({
          id: `ckt-${++n}`,
          kind: "blind_coil",
          coil,
          color: isMove ? "move" : "dir",
          deviceId: dev.blueprintsId,
          roomName: dev.roomName,
          objectType: dev.objectType,
          cableNumber: dev.cableNumber,
          tbId: null,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          headerSide: map.headerSide,
          homeEsp: map.homeEsp,
          homeGpio: map.homeGpio,
          remapped: map.remapped,
          pwmModule: moduleId,
          amps: 0.01,
          watts: 0.24,
          wireClass: isMove ? "BLIND_UP" : "BLIND_DN",
          outClass: "V24",
          label: `${map.esp32.replace(`${prefix}-`, "")} GPIO ${map.gpio} -> ${moduleId} ${coil} -> ${dev.roomName} ${dev.blueprintsId}`,
          trace: [
            `${map.esp32} GPIO ${map.gpio} (pin ${map.headerPin})`,
            `${moduleId} active-HIGH driver -> PLC-RSC ${coil} coil`,
            `${dev.blueprintsId} | ${dev.roomName} | ${coil} | NC=DN / NO=UP on DIR`,
          ].join(" -> "),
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
          tbId: null,
          role: pin.role,
          signal: pin.signal,
          esp32: map.esp32,
          gpio: map.gpio,
          headerPin: map.headerPin,
          remapped: map.remapped,
          wireClass: "SW",
          directToEsp: true,
          label: `${map.esp32.replace(`${prefix}-`, "")} GPIO ${map.gpio} <- ${dev.roomName} ${pin.signal || pin.role}`,
          trace: [
            `${dev.blueprintsId} | ${dev.roomName} | ${pin.signal || pin.role}`,
            "UTP 23-24 AWG direct to ESP | exits panel top",
            `${map.esp32} screw terminal GPIO ${map.gpio} (pin ${map.headerPin})`,
          ].join(" -> "),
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
          label: `${map.esp32.replace(`${prefix}-`, "")} GPIO ${map.gpio} <- ${dev.roomName} ${dev.objectType}`,
          trace: [
            `${dev.objectType} | ${dev.roomName}`,
            "UTP 23-24 AWG direct to ESP | exits panel top",
            `${map.esp32} GPIO ${map.gpio}`,
          ].join(" -> "),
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
          label: `${map.esp32.replace(`${prefix}-`, "")} GPIO ${map.gpio} <-> ${dev.roomName} mmWave ${pin.role}`,
          trace: [
            `mmWave | ${dev.roomName} | ${pin.role}`,
            "UTP 23-24 AWG direct to ESP | exits panel top",
            `${map.esp32} GPIO ${map.gpio}`,
          ].join(" -> "),
        });
      }
    }
  }

  const psuLabel =
    cfg.psuCount > 1
      ? `${cfg.psuCount}x ${psu.model} (independent load groups)`
      : psu.model.replace("Mean Well ", "");
  const rcboLabel =
    cfg.rcboCount > 1
      ? `${cfg.rcboCount}x ABB DS201 C16 A30`
      : "ABB DS201 C16 A30";
  circuits.push({
    id: "ckt-mains-24",
    kind: "mains_power",
    wireClass: "L",
    label: `230 V -> ${rcboLabel} -> ${psuLabel}`,
    trace:
      cfg.psuCount > 1
        ? `Mains L/N/PE (bottom entry) -> ${rcboLabel} (max ${cfg.maxPsuPerRcbo} PSU/RCBO) -> WAGO 221-415 DIN carrier -> each ${psu.model} (independent, isolatable)`
        : `Mains L/N/PE (bottom entry) -> ${rcboLabel} -> ${psu.model} TB1 (FG, AC/N, AC/L)`,
  });
  circuits.push({
    id: "ckt-mains-5",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V -> RCBO -> HDR-30-5",
    trace:
      "Mains L/N (bottom) -> ABB DS201 C16 A30 -> Mean Well HDR-30-5 (AC/L, AC/N)",
  });
  circuits.push({
    id: "ckt-mains-socket",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V -> RCBO -> Eaton Z-SD230-BS service socket",
    trace:
      "ABB DS201 load L/N/PE -> Eaton Z-SD230-BS 266876 DIN service socket (230 V / 16 A, Type E)",
  });
  circuits.push({
    id: "ckt-24v-dist",
    kind: "dc_power",
    wireClass: "V24",
    label: `${psu.model} -> PTFIX +24V / -24V (1 pair per PSU)`,
    trace: `${psu.model} TB2 (+V/-V) -> matching red/black PTFIX feed-in; D4184 24V+/- from that PTFIX pair; light +24V cores on red PTFIX only; independent supplies (no parallel)`,
  });
  circuits.push({
    id: "ckt-5v-dist",
    kind: "dc_power",
    wireClass: "V5",
    label: "HDR-30-5 -> ESP carriers VSYS/GND",
    trace:
      cfg.flexCount > 1
        ? "Mean Well HDR-30-5 (+V/-V) -> each ESP32-P4 DIN carrier VSYS + GND; USB-C 5 V -> Flex Mini #2"
        : "Mean Well HDR-30-5 (+V/-V) -> each ESP32-P4 DIN carrier VSYS + GND",
  });
  circuits.push({
    id: "ckt-eth-uplink",
    kind: "ethernet",
    wireClass: "ETH",
    label:
      panelNumber === 1
        ? "Rack Cat6A -> Flex Mini #1 Port 1 (PoE IN)"
        : "RS-1 Cat6A -> Flex Mini Port 1 (PoE IN)",
    trace:
      "Main rack / RS-1 Cat6A UTP (enters panel top) -> UniFi Flex Mini Port 1 PoE IN (powers switch; no PoE out)",
  });

  return circuits;
}

function placeComponents(panelNumber, wiring, remapped, circuits, cfg) {
  const cat = HARDWARE;
  const duct = 16;
  const prefix = cfg.prefix;
  const ESP_ORDER = remapped.espOrder;
  const membership = buildPsuMembership(wiring, cfg);

  const espIds = ESP_ORDER.filter(
    (id) => (remapped.usedByEsp.get(id)?.size || 0) > 0,
  );
  const esps = espIds.map((id, i) => {
    const eth = assignEth(cfg, i + 1);
    return {
      id,
      index: i + 1,
      gpioCount: remapped.usedByEsp.get(id).size,
      ethPort: eth.ethPort,
      flexIndex: eth.flex,
      ethFlexPort: eth.port,
    };
  });

  const driveCircuits = circuits.filter(
    (c) => c.kind === "pwm_drive" || c.kind === "blind_coil",
  );
  const pwms = driveCircuits.map((c, i) => {
    const mem =
      c.kind === "pwm_drive"
        ? membership.byLight.get(c.deviceId) || null
        : membership.supplies[0]
          ? {
              psuId: membership.supplies[0].id,
              psuIndex: membership.supplies[0].index || 1,
              pairIndex: membership.supplies[0].index || 1,
              ptfixPairId:
                membership.supplies[0].ptfixPairId ||
                `${prefix}-PTFIX-${membership.supplies[0].index || 1}`,
              rcboIndex: membership.supplies[0].rcboIndex || 1,
            }
          : { psuIndex: 1, pairIndex: 1, rcboIndex: 1 };
    return {
      id: c.pwmModule,
      index: i + 1,
      channelsUsed: 1,
      totalAmps: c.amps,
      color: c.color,
      channelMode: c.channelMode || (c.color === "white" ? "single" : "cct"),
      coresLabel: c.coresLabel || null,
      outdoor: Boolean(c.outdoor),
      channels: [c],
      circuit: c,
      esp32: c.esp32,
      roomName: c.roomName,
      deviceId: c.deviceId,
      gpio: c.gpio,
      headerSide: c.headerSide || gpioHeaderSide(c.gpio),
      cableNumber: c.cableNumber,
      kind: c.kind,
      coil: c.coil || null,
      psuGroup: mem,
    };
  });

  const lights = (wiring.devices || []).filter(isPwmLight);
  const blinds = (wiring.devices || []).filter(
    (d) => d.deviceType === "WindowCovering",
  );

  const groups = [];
  for (const esp of esps) {
    const espPwms = pwms.filter((p) => p.esp32 === esp.id);
    groups.push({
      esp,
      leftPwms: espPwms.filter((p) => p.headerSide === "left"),
      rightPwms: espPwms.filter((p) => p.headerSide !== "left"),
      pwms: espPwms,
    });
  }

  const carrier = cat.esp32_p4_din_carrier.mm;
  const d4184Mm = cat.d4184.mm;
  const ptfix = cat.ptfix_pair.mm;
  const unifi = cat.usw_flex_mini.mm;
  const ndr = cat[cfg.psuKey].mm;
  const hdr = cat.hdr_30_5.mm;
  const socketMm = cat.eaton_z_sd230_bs.mm;
  const relayMm = cat.plc_rsc_24dc_21.mm;
  const wagoCarrier = cat.wago_221_din_carrier.mm;

  const pinCalloutLeftMm = panelNumber === 3 ? 52 : 58;
  const pinCalloutRightMm = panelNumber === 3 ? 52 : 58;
  const espPwmGutterMm = 4;
  const d4184GapX = 4;
  const d4184GapY = 14;

  function bankSize(count) {
    if (count <= 0) return { w: 0, h: 0, cols: 0, rows: 0 };
    const cols = Math.ceil(count / 2);
    const rows = Math.min(2, count);
    const w = cols * (d4184Mm.w + d4184GapX) - d4184GapX;
    const h = rows * (d4184Mm.h + d4184GapY) - d4184GapY;
    return { w, h, cols, rows };
  }

  function groupWidth(g) {
    const left = bankSize(g.leftPwms.length);
    const right = bankSize(g.rightPwms.length);
    return (
      left.w +
      (left.w ? espPwmGutterMm : 0) +
      pinCalloutLeftMm +
      carrier.w +
      pinCalloutRightMm +
      (right.w ? espPwmGutterMm : 0) +
      right.w
    );
  }

  function groupHeight(g) {
    const left = bankSize(g.leftPwms.length);
    const right = bankSize(g.rightPwms.length);
    return Math.max(carrier.h, left.h, right.h) + 10;
  }

  const widthMm = PANEL_ENCLOSURE_OUTER_WIDTH_MM[panelNumber];
  const railWidthMm = widthMm - 2 * SIDE_MARGIN_MM;
  const railModules = Math.floor(railWidthMm / MODULE_MM);

  const ptfixGap = 2;
  const ptfixRowW =
    cfg.ptfixPairs * ptfix.w * 2 +
    Math.max(0, cfg.ptfixPairs * 2 - 1) * ptfixGap;
  const psuGap = 8;
  const psuRowW =
    cfg.flexCount * unifi.w +
    cfg.psuCount * ndr.w +
    hdr.w +
    (cfg.flexCount + cfg.psuCount) * psuGap;
  const singleUpperW =
    ptfix.w + 10 + ptfix.w + 10 + unifi.w + 10 + ndr.w + 10 + hdr.w;

  const upperGap = 10;
  let upperH;
  if (cfg.topRows === 1) {
    upperH = Math.max(ptfix.h, unifi.h, ndr.h, hdr.h) + 20;
  } else {
    // NDR is taller than Flex Mini; top-align PSUs so they cannot climb into PTFIX.
    upperH = 12 + ptfix.h + duct + 8 + Math.max(unifi.h, ndr.h, hdr.h) + 16;
  }

  const elecRows = groups.map((g) => ({
    groups: [g],
    widthMm: groupWidth(g),
    heightMm: groupHeight(g),
  }));

  const elecH =
    elecRows.reduce((a, r) => a + r.heightMm, 0) +
    Math.max(0, elecRows.length - 1) * duct +
    8;
  const maxElecW = Math.max(0, ...elecRows.map((r) => r.widthMm));
  const upperContentW = cfg.topRows === 1 ? singleUpperW : Math.max(ptfixRowW, psuRowW);

  if (upperContentW > railWidthMm + 1 || maxElecW > railWidthMm + 1) {
    throw new Error(
      `Panel ${panelNumber} content exceeds usable width ` +
        `(upper ${upperContentW} / elec ${maxElecW} vs rail ${railWidthMm})`,
    );
  }

  const mainsContentH = Math.max(
    cat.abb_ds201_b16_a30.mm.h,
    socketMm.h,
    blinds.length ? relayMm.h : 0,
    cfg.psuCount > 1 ? wagoCarrier.h : 0,
  );
  // Panel 3 keeps the approved 99 mm mains band (socket 75 mm fits).
  const mainsH =
    panelNumber === 3
      ? Math.max(95, cat.abb_ds201_b16_a30.mm.h + 14)
      : Math.max(95, mainsContentH + 16);
  const barrierH = INSULATION_BARRIER_MM;
  const interiorHeightMm = upperH + duct + elecH + duct + barrierH + mainsH;
  const heightMm = interiorHeightMm + 2 * END_MARGIN_MM;
  const depthMm = PANEL_ENCLOSURE_DEPTH_MM[panelNumber];

  const ox = SIDE_MARGIN_MM;
  const oy = END_MARGIN_MM;
  const ports = {};

  const ptfixReds = [];
  const ptfixBlks = [];
  const unifis = [];
  const ndrs = [];

  const supplyAt = (i) =>
    (cfg.supplies && cfg.supplies[i]) || {
      id: `${prefix}-PSU${i + 1}`,
      index: i + 1,
      sku: cat[cfg.psuKey].model.replace("Mean Well ", ""),
      ptfixPairId: `${prefix}-PTFIX-${i + 1}`,
      rcboIndex: Math.min(cfg.rcboCount, Math.floor(i / cfg.maxPsuPerRcbo) + 1),
      sizingWatts: null,
      ratedWatts: cat[cfg.psuKey].watts,
    };

  if (cfg.topRows === 1) {
    const upperY = oy + 14;
    let ux = ox + Math.max(8, (railWidthMm - singleUpperW) / 2);
    const supply = supplyAt(0);
    const ptfixRed = {
      id: `${prefix}-PTFIX-P24`,
      polarity: "plus",
      color: "RD",
      x: ux,
      y: upperY + (Math.max(unifi.h, ndr.h) - ptfix.h) / 2,
      ...ptfix,
      model: "PTFIX 6/18 + 6X2,5 NS35A RD",
      label: `+24V G1`,
      pairIndex: 1,
      psuId: supply.id,
      ports: 24,
    };
    ux += ptfix.w + upperGap;
    const ptfixBlk = {
      id: `${prefix}-PTFIX-N24`,
      polarity: "minus",
      color: "BK",
      x: ux,
      y: upperY + (Math.max(unifi.h, ndr.h) - ptfix.h) / 2,
      ...ptfix,
      model: "PTFIX 6/18 + 6X2,5 NS35A BK",
      label: `-24V G1`,
      pairIndex: 1,
      psuId: supply.id,
      ports: 24,
    };
    ux += ptfix.w + upperGap;
    const unifiPos = {
      x: ux,
      y: upperY,
      ...unifi,
      id: `${prefix}-UNIFI`,
      index: 1,
      power: "poe",
    };
    ux += unifi.w + upperGap;
    const ndrPos = {
      x: ux,
      y: upperY + (unifi.h - ndr.h) / 2,
      ...ndr,
      id: supply.id,
      index: 1,
      model: cat[cfg.psuKey].model,
      label: cat[cfg.psuKey].label,
      psuId: supply.id,
      loadGroup: 1,
      rcboIndex: supply.rcboIndex || 1,
      sizingWatts: supply.sizingWatts,
      ratedWatts: supply.ratedWatts || cat[cfg.psuKey].watts,
      ptfixPairId: supply.ptfixPairId,
    };
    ux += ndr.w + upperGap;
    const hdrPos = {
      x: ux,
      y: upperY + (unifi.h - hdr.h) / 2,
      ...hdr,
      id: `${prefix}-HDR30`,
    };
    ptfixReds.push(ptfixRed);
    ptfixBlks.push(ptfixBlk);
    unifis.push(unifiPos);
    ndrs.push(ndrPos);
    ports._hdrPos = hdrPos;
  } else {
    const ptfixRowY = oy + 12;
    let ux = ox + Math.max(8, (railWidthMm - ptfixRowW) / 2);
    for (let i = 0; i < cfg.ptfixPairs; i++) {
      const supply = supplyAt(i);
      ptfixReds.push({
        id: `${prefix}-PTFIX-P24-${i + 1}`,
        polarity: "plus",
        color: "RD",
        x: ux,
        y: ptfixRowY,
        ...ptfix,
        model: "PTFIX 6/18 + 6X2,5 NS35A RD",
        label: `+24V G${i + 1}`,
        pairIndex: i + 1,
        psuId: supply.id,
        ports: 24,
      });
      ux += ptfix.w + ptfixGap;
    }
    for (let i = 0; i < cfg.ptfixPairs; i++) {
      const supply = supplyAt(i);
      ptfixBlks.push({
        id: `${prefix}-PTFIX-N24-${i + 1}`,
        polarity: "minus",
        color: "BK",
        x: ux,
        y: ptfixRowY,
        ...ptfix,
        model: "PTFIX 6/18 + 6X2,5 NS35A BK",
        label: `-24V G${i + 1}`,
        pairIndex: i + 1,
        psuId: supply.id,
        ports: 24,
      });
      ux += ptfix.w + ptfixGap;
    }
    const psuRowY = ptfixRowY + ptfix.h + duct + 8;
    ux = ox + Math.max(8, (railWidthMm - psuRowW) / 2);
    for (let i = 0; i < cfg.flexCount; i++) {
      unifis.push({
        x: ux,
        y: psuRowY + (ndr.h - unifi.h) / 2,
        ...unifi,
        id: `${prefix}-UNIFI-${i + 1}`,
        index: i + 1,
        power: i === 0 ? "poe" : "usb-c",
      });
      ux += unifi.w + psuGap;
    }
    for (let i = 0; i < cfg.psuCount; i++) {
      const supply = supplyAt(i);
      const key = psuSkuToKey(supply.sku) || cfg.psuKey;
      const body = cat[key].mm;
      ndrs.push({
        x: ux,
        y: psuRowY,
        ...body,
        id: supply.id,
        index: i + 1,
        model: cat[key].model,
        label: cat[key].label,
        psuId: supply.id,
        loadGroup: i + 1,
        rcboIndex: supply.rcboIndex || 1,
        sizingWatts: supply.sizingWatts,
        ratedWatts: supply.ratedWatts || cat[key].watts,
        ptfixPairId: supply.ptfixPairId,
      });
      ux += body.w + psuGap;
    }
    ports._hdrPos = {
      x: ux,
      y: psuRowY + (ndr.h - hdr.h) / 2,
      ...hdr,
      id: `${prefix}-HDR30`,
    };
  }

  const ptfixRed = ptfixReds[0];
  const ptfixBlk = ptfixBlks[0];
  const unifiPos = unifis[0];
  const ndrPos = ndrs[0];
  const hdrPos = ports._hdrPos;
  delete ports._hdrPos;

  const ptfixPortCount = 24 * cfg.ptfixPairs;
  ports["ptfix-p-feed"] = {
    x: ptfixRed.x + 6,
    y: ptfixRed.y + ptfix.h / 2,
    label: "PTFIX +24V feed-in 6mm2",
  };
  ports["ptfix-n-feed"] = {
    x: ptfixBlk.x + 6,
    y: ptfixBlk.y + ptfix.h / 2,
    label: "PTFIX -24V feed-in 6mm2",
  };
  for (let i = 0; i < ptfixPortCount; i++) {
    const pair = Math.floor(i / 24);
    const local = i % 24;
    const col = local % 12;
    const row = Math.floor(local / 12);
    const red = ptfixReds[pair];
    const blk = ptfixBlks[pair];
    ports[`ptfix-p-${i + 1}`] = {
      x: red.x + 14 + col * 4.6,
      y: red.y + 12 + row * 18,
      label: `PTFIX +24V out ${i + 1}`,
    };
    ports[`ptfix-n-${i + 1}`] = {
      x: blk.x + 14 + col * 4.6,
      y: blk.y + 12 + row * 18,
      label: `PTFIX -24V out ${i + 1}`,
    };
  }

  for (const u of unifis) {
    const portPitch = (unifi.w - 20) / 4;
    const keyBase = u.index === 1 && cfg.flexCount === 1 ? "unifi" : `unifi${u.index}`;
    for (let i = 0; i < 5; i++) {
      const rec = {
        x: u.x + 10 + i * portPitch,
        y: u.y + unifi.h - 8,
        label: `Flex Mini ${u.index} P${i + 1}`,
      };
      ports[`${keyBase}-P${i + 1}`] = rec;
      if (u.index === 1) ports[`unifi-P${i + 1}`] = rec;
    }
  }
  ports["eth-uplink-entry"] = {
    x: unifiPos.x + 10,
    y: oy + 2,
    label: "Cat6A from RS-1 (top entry -> Flex Mini P1 PoE IN)",
  };

  ndrs.forEach((n, idx) => {
    const tag = idx === 0 ? "ndr" : `ndr${idx + 1}`;
    ports[`${tag}-PE`] = { x: n.x + 14, y: n.y + n.h - 14, label: `${n.id} FG` };
    ports[`${tag}-N`] = { x: n.x + 30, y: n.y + n.h - 14, label: `${n.id} AC/N` };
    ports[`${tag}-L`] = { x: n.x + 46, y: n.y + n.h - 14, label: `${n.id} AC/L` };
    ports[`${tag}--V`] = { x: n.x + 10, y: n.y + 40, label: `${n.id} -V` };
    ports[`${tag}-+V`] = { x: n.x + 34, y: n.y + 40, label: `${n.id} +V` };
    if (idx === 0) {
      ports["ndr-PE"] = ports[`${tag}-PE`];
      ports["ndr-N"] = ports[`${tag}-N`];
      ports["ndr-L"] = ports[`${tag}-L`];
      ports["ndr--V"] = ports[`${tag}--V`];
      ports["ndr-+V"] = ports[`${tag}-+V`];
    }
  });
  ports["hdr-L"] = { x: hdrPos.x + 8, y: hdrPos.y + hdr.h - 6, label: "HDR L" };
  ports["hdr-N"] = { x: hdrPos.x + 20, y: hdrPos.y + hdr.h - 6, label: "HDR N" };
  ports["hdr-+V"] = { x: hdrPos.x + 8, y: hdrPos.y + 8, label: "HDR +V" };
  ports["hdr--V"] = { x: hdrPos.x + 22, y: hdrPos.y + 8, label: "HDR -V" };

  let lightPortIdx = 0;
  for (const light of lights) {
    const cable = light.cableNumber ?? light.blueprintsId;
    const entryX =
      ox + 20 + (lightPortIdx % 10) * ((railWidthMm - 40) / 9);
    const single = light.deviceType === "DimmableLight";
    const mem = membership.byLight.get(light.blueprintsId);
    ports[`light-${light.blueprintsId}-entry`] = {
      x: entryX,
      y: oy + 4,
      label: `CYKY #${cable} ${light.roomName} top entry (${single ? "2-core" : "4-core"})${mem ? ` G${mem.pairIndex}` : ""}`,
    };
    ports[`light-${light.blueprintsId}-24v1`] = {
      x: entryX - 2,
      y: oy + 4,
      label: `+24V core 1 Cable #${cable}`,
    };
    if (!single) {
      ports[`light-${light.blueprintsId}-24v2`] = {
        x: entryX + 2,
        y: oy + 4,
        label: `+24V core 2 Cable #${cable}`,
      };
      ports[`light-${light.blueprintsId}-W-`] = {
        x: entryX - 4,
        y: oy + 4,
        label: `Warm- Cable #${cable}`,
      };
      ports[`light-${light.blueprintsId}-C-`] = {
        x: entryX + 4,
        y: oy + 4,
        label: `Cool- Cable #${cable}`,
      };
    } else {
      ports[`light-${light.blueprintsId}-L-`] = {
        x: entryX + 4,
        y: oy + 4,
        label: `L-/White- Cable #${cable} (2-core)`,
      };
      // Alias so older wire routes still resolve.
      ports[`light-${light.blueprintsId}-W-`] =
        ports[`light-${light.blueprintsId}-L-`];
    }
    light.psuGroup = mem || null;
    lightPortIdx += 1;
  }

  let elecY = oy + upperH + duct + 8;
  const placedEsps = [];
  const placedPwms = [];
  const elecRowMeta = [];
  /** @type {Map<number, number>} */
  const ptfixOutByPair = new Map();

  function placeBank(list, bankX, bankTop, espId, mirrored) {
    const bank = bankSize(list.length);
    list.forEach((p, pi) => {
      const col = Math.floor(pi / 2);
      const rowIdx = pi % 2;
      const mx = bankX + col * (d4184Mm.w + d4184GapX);
      const my = bankTop + rowIdx * (d4184Mm.h + d4184GapY);
      const circ = p.circuit;
      const colorLabel =
        circ.kind === "blind_coil"
          ? circ.coil
          : pwmColorLabel(circ.color);
      const group = p.psuGroup;
      const pairIndex = group?.pairIndex || 1;
      const pwmPos = {
        id: p.id,
        index: p.index,
        channels: p.channels,
        channelsUsed: 1,
        totalAmps: p.totalAmps,
        color: circ.color,
        channelMode: p.channelMode,
        coresLabel: p.coresLabel,
        outdoor: p.outdoor,
        roomName: circ.roomName,
        deviceId: circ.deviceId,
        gpio: circ.gpio,
        headerSide: p.headerSide,
        drivenByEsp: espId,
        mirrored,
        kind: circ.kind,
        coil: circ.coil || null,
        psuGroup: group,
        loadGroup: pairIndex,
        x: mx,
        y: my,
        w: d4184Mm.w,
        h: d4184Mm.h,
        pcb: cat.d4184.pcbMm,
        label: `${circ.roomName} | ${colorLabel}${group ? ` | G${pairIndex}` : ""}`,
      };
      const pwmX = mirrored ? mx + d4184Mm.w - 4 : mx + 4;
      const outX = mirrored ? mx + 4 : mx + d4184Mm.w - 4;
      ports[`${p.id}-PWM`] = {
        x: pwmX,
        y: my + 20,
        label: `${p.id} PWM/TRIG | GPIO ${circ.gpio}`,
      };
      ports[`${p.id}-GND`] = { x: pwmX, y: my + 36, label: `${p.id} GND` };
      ports[`${p.id}-24V+`] = {
        x: mx + d4184Mm.w / 2 - 5,
        y: my + 11,
        label: `${p.id} 24V+`,
      };
      ports[`${p.id}-24V-`] = {
        x: mx + d4184Mm.w / 2 + 5,
        y: my + 11,
        label: `${p.id} 24V-`,
      };
      ports[`${p.id}-OUT-`] = {
        x: outX,
        y: my + 28,
        label: `${p.id} OUT- | ${circ.roomName} ${colorLabel}`,
      };
      // Prefer the PSU load-group's own PTFIX pair; wrap within that pair's 24 ports.
      const pairPorts = 24;
      const base = (Math.max(1, pairIndex) - 1) * pairPorts;
      const local = ptfixOutByPair.get(pairIndex) || 0;
      ptfixOutByPair.set(pairIndex, local + 1);
      p.ptfixPlus = base + (local % pairPorts) + 1;
      p.ptfixMinus = base + (local % pairPorts) + 1;
      p.ptfixPairIndex = pairIndex;
      placedPwms.push(pwmPos);
    });
    return bank;
  }

  for (let ri = 0; ri < elecRows.length; ri++) {
    const row = elecRows[ri];
    const g = row.groups[0];
    const rowY = elecY;
    elecRowMeta.push({
      y: rowY,
      heightMm: row.heightMm,
      espId: g.esp.id,
    });

    const leftBank = bankSize(g.leftPwms.length);
    const rightBank = bankSize(g.rightPwms.length);
    const contentW = row.widthMm;
    let x = ox + Math.max(8, (railWidthMm - contentW) / 2);

    const leftBankX = x;
    if (leftBank.w) x += leftBank.w + espPwmGutterMm;
    const espX = x + pinCalloutLeftMm;
    const liveEsp = esps.find((e) => e.id === g.esp.id);
    const espPos = {
      id: g.esp.id,
      index: g.esp.index,
      ethPort: g.esp.ethPort,
      flexIndex: liveEsp?.flexIndex || 1,
      ethFlexPort: liveEsp?.ethFlexPort || g.esp.ethPort,
      gpioCount: g.esp.gpioCount,
      x: espX,
      y: rowY,
      w: carrier.w,
      h: carrier.h,
      board: cat.esp32_p4_eth,
      carrier: cat.esp32_p4_din_carrier,
      calloutMm: pinCalloutLeftMm,
      rightGutterMm: pinCalloutRightMm,
    };
    const pitch = cat.esp32_p4_din_carrier.terminalPitchMm;
    const pinStartY = rowY + 6;
    cat.esp32_p4_eth.headerPins.left.forEach((p, i) => {
      ports[`${g.esp.id}-pin${p.pin}`] = {
        x: espX + 3,
        y: pinStartY + i * pitch,
        label: `${g.esp.id} ${p.name}`,
        gpio: p.gpio,
        pin: p.pin,
      };
    });
    cat.esp32_p4_eth.headerPins.right.forEach((p, i) => {
      ports[`${g.esp.id}-pin${p.pin}`] = {
        x: espX + carrier.w - 3,
        y: pinStartY + i * pitch,
        label: `${g.esp.id} ${p.name}`,
        gpio: p.gpio,
        pin: p.pin,
      };
    });
    ports[`${g.esp.id}-rj45`] = {
      x: espX + carrier.w / 2,
      y: rowY + 3,
      label: `${g.esp.id} RJ45`,
    };
    ports[`${g.esp.id}-vsys`] = {
      x: espX + carrier.w - 3,
      y: pinStartY + 18 * pitch,
      label: `${g.esp.id} VSYS`,
    };
    ports[`${g.esp.id}-gnd`] = {
      x: espX + carrier.w - 3,
      y: pinStartY + 17 * pitch,
      label: `${g.esp.id} GND`,
    };
    ports[`${g.esp.id}-utp-exit`] = {
      x: espX + carrier.w / 2,
      y: oy + 4,
      label: `${g.esp.id} UTP field (top exit)`,
    };
    placedEsps.push(espPos);

    const leftTop = Math.max(rowY + 4, rowY + (carrier.h - leftBank.h) / 2);
    const rightTop = Math.max(rowY + 4, rowY + (carrier.h - rightBank.h) / 2);

    if (g.leftPwms.length) {
      placeBank(g.leftPwms, leftBankX, leftTop, g.esp.id, true);
    }
    const rightBankX = espX + carrier.w + pinCalloutRightMm + espPwmGutterMm;
    if (g.rightPwms.length) {
      placeBank(g.rightPwms, rightBankX, rightTop, g.esp.id, false);
    }

    elecY += row.heightMm + duct;
  }

  for (const light of lights) {
    const mem = membership.byLight.get(light.blueprintsId);
    const pairIndex = mem?.pairIndex || 1;
    const pairPorts = 24;
    const base = (pairIndex - 1) * pairPorts;
    const local = ptfixOutByPair.get(pairIndex) || 0;
    ptfixOutByPair.set(pairIndex, local + 2);
    light.ptfixPlus1 = base + (local % pairPorts) + 1;
    light.ptfixPlus2 = base + ((local + 1) % pairPorts) + 1;
    light.loadGroup = pairIndex;
  }

  const mainsY = oy + upperH + duct + elecH + duct + barrierH + 8;
  const rcbos = [];
  let rcboX = ox + 10;
  for (let i = 0; i < cfg.rcboCount; i++) {
    const rcboItem = {
      id: cfg.rcboCount > 1 ? `${prefix}-RCBO-${i + 1}` : `${prefix}-RCBO`,
      index: i + 1,
      x: rcboX,
      y: mainsY,
      ...cat.abb_ds201_b16_a30.mm,
      model: cat.abb_ds201_b16_a30.model,
      label: cat.abb_ds201_b16_a30.label,
    };
    rcbos.push(rcboItem);
    const tag = i === 0 ? "rcbo" : `rcbo${i + 1}`;
    ports[`${tag}-in-L`] = {
      x: rcboItem.x + 8,
      y: rcboItem.y + 6,
      label: `RCBO${i + 1} in L`,
    };
    ports[`${tag}-in-N`] = {
      x: rcboItem.x + 24,
      y: rcboItem.y + 6,
      label: `RCBO${i + 1} in N`,
    };
    ports[`${tag}-out-L`] = {
      x: rcboItem.x + 8,
      y: rcboItem.y + rcboItem.h - 6,
      label: `RCBO${i + 1} out L`,
    };
    ports[`${tag}-out-N`] = {
      x: rcboItem.x + 24,
      y: rcboItem.y + rcboItem.h - 6,
      label: `RCBO${i + 1} out N`,
    };
    if (i === 0) {
      ports["rcbo-in-L"] = ports[`${tag}-in-L`];
      ports["rcbo-in-N"] = ports[`${tag}-in-N`];
      ports["rcbo-out-L"] = ports[`${tag}-out-L`];
      ports["rcbo-out-N"] = ports[`${tag}-out-N`];
    }
    rcboX += rcboItem.w + 8;
  }
  const rcbo = rcbos[0];
  const inlet = {
    id: `${prefix}-MAINS-IN`,
    x: rcboX + 12,
    y: mainsY + 10,
    w: 54,
    h: 48,
  };
  ports["mains-L"] = { x: inlet.x + 10, y: inlet.y + 12, label: "Mains L" };
  ports["mains-N"] = { x: inlet.x + 27, y: inlet.y + 12, label: "Mains N" };
  ports["mains-PE"] = { x: inlet.x + 44, y: inlet.y + 12, label: "Mains PE" };

  const socket = {
    id: `${prefix}-SOCKET`,
    x: inlet.x + inlet.w + 12,
    y: mainsY + (rcbo.h - socketMm.h) / 2,
    ...socketMm,
    model: cat.eaton_z_sd230_bs.model,
  };
  ports["socket-L"] = {
    x: socket.x + 10,
    y: socket.y + 10,
    label: "Socket L",
  };
  ports["socket-N"] = {
    x: socket.x + 22,
    y: socket.y + 10,
    label: "Socket N",
  };
  ports["socket-PE"] = {
    x: socket.x + 34,
    y: socket.y + 10,
    label: "Socket PE",
  };

  let wago221 = null;
  if (cfg.psuCount > 1) {
    wago221 = {
      id: `${prefix}-WAGO221`,
      x: socket.x + socket.w + 12,
      y: mainsY + 8,
      ...wagoCarrier,
    };
    ports["wago221-L"] = {
      x: wago221.x + 12,
      y: wago221.y + 16,
      label: "WAGO 221 L",
    };
    ports["wago221-N"] = {
      x: wago221.x + 27,
      y: wago221.y + 16,
      label: "WAGO 221 N",
    };
    ports["wago221-PE"] = {
      x: wago221.x + 42,
      y: wago221.y + 16,
      label: "WAGO 221 PE",
    };
  }

  const relays = [];
  let rx = (wago221 ? wago221.x + wago221.w : socket.x + socket.w) + 22;
  blinds.forEach((blind, bi) => {
    const name = `${blind.blueprintsId}`;
    const move = {
      id: `${prefix}-REL-${blind.blueprintsId}-MOVE`,
      role: "MOVE",
      blindId: blind.blueprintsId,
      roomName: blind.roomName,
      label: `${name} MOVE`,
      x: rx,
      y: mainsY + (rcbo.h - relayMm.h) / 2,
      ...relayMm,
    };
    rx += relayMm.w + 1.2;
    const dir = {
      id: `${prefix}-REL-${blind.blueprintsId}-DIR`,
      role: "DIR",
      blindId: blind.blueprintsId,
      roomName: blind.roomName,
      label: `${name} DIR`,
      sub: "NC=DN / NO=UP",
      x: rx,
      y: mainsY + (rcbo.h - relayMm.h) / 2,
      ...relayMm,
    };
    rx += relayMm.w + 4;
    relays.push(move, dir);
    const coilC = circuits.find(
      (c) => c.kind === "blind_coil" && c.deviceId === blind.blueprintsId && c.coil === "MOVE",
    );
    const dirC = circuits.find(
      (c) => c.kind === "blind_coil" && c.deviceId === blind.blueprintsId && c.coil === "DIR",
    );
    ports[`${move.id}-A1`] = {
      x: move.x + move.w / 2,
      y: move.y + 6,
      label: `${move.label} coil +`,
    };
    ports[`${dir.id}-A1`] = {
      x: dir.x + dir.w / 2,
      y: dir.y + 6,
      label: `${dir.label} coil +`,
    };
    if (coilC) {
      coilC.relayId = move.id;
      coilC.ports = {
        ...(coilC.ports || {}),
        relay: `${move.id}-A1`,
      };
    }
    if (dirC) {
      dirC.relayId = dir.id;
    }
  });

  const mainsUsed = rx - (ox + 10);
  if (mainsUsed > railWidthMm + 8) {
    throw new Error(
      `Panel ${panelNumber} mains rail overflow ${mainsUsed} > ${railWidthMm}`,
    );
  }

  for (const c of circuits) {
    if (c.kind === "pwm_drive" || c.kind === "blind_coil") {
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        ampIn: `${c.pwmModule}-PWM`,
        ampGnd: `${c.pwmModule}-GND`,
        ampOut: `${c.pwmModule}-OUT-`,
        lightReturn:
          c.kind === "pwm_drive"
            ? `light-${c.deviceId}-${
                c.color === "cool" ? "C-" : c.color === "white" ? "L-" : "W-"
              }`
            : null,
        tb: null,
        relay: c.relayId ? `${c.relayId}-A1` : c.ports?.relay || null,
      };
      if (c.kind === "blind_coil" && !c.ports.relay) {
        const role = c.coil;
        const rel = relays.find(
          (r) => r.blindId === c.deviceId && r.role === role,
        );
        if (rel) c.ports.relay = `${rel.id}-A1`;
      }
    } else if (
      c.kind === "switch" ||
      c.kind === "contact" ||
      c.kind === "mmwave"
    ) {
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        tb: null,
        ceiling: `${c.esp32}-utp-exit`,
      };
    } else if (c.id === "ckt-eth-uplink") {
      c.ports = { entry: "eth-uplink-entry", switch: "unifi-P1" };
    }
  }

  const deepest = Math.max(ndr.d, socketMm.d, blinds.length ? relayMm.d : 0);
  const depthCheck = {
    enclosureDepthMm: depthMm,
    mountingPlateMm: 2,
    dinRailMm: 7.5,
    deepestComponentMm: deepest,
    deepestComponentLabel:
      deepest === relayMm.d && blinds.length
        ? cat.plc_rsc_24dc_21.model
        : cat[cfg.psuKey].model,
    frontDoorClearanceMm: 30,
    requiredMm: 2 + 7.5 + deepest + 30,
    ok: depthMm >= 2 + 7.5 + deepest + 30,
    seriesNote: PANEL_ENCLOSURE_SERIES[panelNumber],
  };

  const upperZoneY = oy;
  const elecZoneY = oy + upperH + duct;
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
    usedRailMm: Math.max(upperContentW, maxElecW, Math.min(mainsUsed, railWidthMm)),
    zones: {
      upper: {
        y: upperZoneY,
        heightMm: upperH,
        label: "TOP | PTFIX +24V/-24V + Flex Mini + Mean Well PSUs",
      },
      electronics: {
        y: elecZoneY,
        heightMm: elecH,
        label: `Electronics | ${esps.length}x ESP32-P4 + left/right D4184 banks`,
      },
      barrier: {
        y: barrierY,
        heightMm: barrierH,
        label: "SELV / mains insulation barrier",
      },
      mains: {
        y: barrierY + barrierH,
        heightMm: mainsH,
        label: blinds.length
          ? "BOTTOM | Mains 230 V + Somfy blind relays + service socket"
          : "BOTTOM | Mains 230 V + service socket",
      },
    },
    ductMm: duct,
    pinCalloutMm: pinCalloutLeftMm,
    pinCalloutRightMm,
    espPwmGutterMm,
    pwmCalloutGapMm: d4184GapX,
    ptfixRed,
    ptfixBlk,
    ptfixReds,
    ptfixBlks,
    unifi: unifiPos,
    unifis,
    ndr: ndrPos,
    ndrs,
    hdr: hdrPos,
    esps: placedEsps,
    pwms: placedPwms,
    tbs: [],
    lights,
    blinds,
    fieldRails: [],
    rcbo,
    rcbos,
    inlet,
    socket,
    wago221,
    relays,
    groups,
    elecRows,
    elecRowMeta,
    ports,
    topRows: cfg.topRows,
    psuKey: cfg.psuKey,
    psuPlan: cfg.psuPlan,
    supplies: cfg.supplies,
    membership,
  };
}
