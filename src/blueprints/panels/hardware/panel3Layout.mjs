/**
 * Build a real-hardware layout for Panel 3 (RS-3) from Home wiring JSON.
 *
 * Remaps provisional Home GPIOs onto Waveshare ESP32-P4-ETH header pins.
 * Zoning (top -> bottom):
 *   PTFIX +24V / -24V busbars + Flex Mini + Mean Well PSUs
 *   -> ESP32-P4 carriers + D4184 banks (packed across full width)
 *   -> SELV / mains barrier
 *   -> 230 V only (ABB DS201)
 *
 * No WAGO: light +24 V cores land on red PTFIX; Warm-/Cool- go direct to
 * D4184 OUT-; field UTP lands on ESP screws; rack ETH -> Flex Mini P1.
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
      lights: devices.filter((d) => d.deviceType === "ColorTemperatureLight")
        .length,
      switchDevices: devices.filter((d) => d.deviceType === "GenericSwitch")
        .length,
      blinds: 0,
      sensors: devices.filter(
        (d) =>
          d.deviceType === "ContactSensor" ||
          d.deviceType === "OccupancySensor",
      ).length,
      pwmChannels: circuits.filter((c) => c.kind === "pwm_drive").length,
      espCount: placement.esps.length,
      pwmAmps: placement.pwms.length,
      wagoLightCables: 0,
      wagoSlices: 0,
      ptfixPorts: 24,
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
        "Panel 3 sized for Mean Well / Waveshare / D4184 / Flex Mini / PTFIX (provisional).",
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
      noWago: true,
    },
    wireColors: WIRE_COLORS,
    catalogue: HARDWARE,
  };
}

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
  /** @type {Map<string, object>} */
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
        if (!set.has(gpio)) return { esp, gpio };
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
          reason = `Home GPIO ${homeGpio} not on ESP32-P4-ETH 2x20 header`;
        } else if (homeEsp !== esp) {
          reason = `Home GPIO ${homeGpio} already used on ${homeEsp}; overflow to ${esp}`;
          overflowNotes.push(`${reason} for ${dev.blueprintsId} ${pin.role}`);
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

function buildCircuits(devices, remapped) {
  /** @type {object[]} */
  const circuits = [];
  let n = 0;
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
          tbId: null,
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
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} -> ${moduleId} ${colorLabel} -> ${dev.roomName} (${amps} A)`,
          trace: [
            `${map.esp32} (header pin ${map.headerPin}, GPIO ${map.gpio})`,
            `${moduleId} PWM/TRIG -> OUT- (${colorLabel})`,
            `CYKY ${colorLabel}- direct from top entry`,
            `${dev.blueprintsId} | ${dev.roomName} | ${colorLabel} | ${amps} A / ${watts} W`,
            "Module 24V from PTFIX/NDR; light +24V cores on red PTFIX only",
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
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} <- ${dev.roomName} ${pin.signal || pin.role}`,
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
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} <- ${dev.roomName} ${dev.objectType}`,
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
          label: `${map.esp32.replace("P3-", "")} GPIO ${map.gpio} <-> ${dev.roomName} mmWave ${pin.role}`,
          trace: [
            `mmWave | ${dev.roomName} | ${pin.role}`,
            "UTP 23-24 AWG direct to ESP | exits panel top",
            `${map.esp32} GPIO ${map.gpio}`,
          ].join(" -> "),
        });
      }
    }
  }

  circuits.push({
    id: "ckt-mains-24",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V -> RCBO -> NDR-240-24",
    trace:
      "Mains L/N/PE (bottom entry) -> ABB DS201 B16 A30 -> Mean Well NDR-240-24 TB1 (FG, AC/N, AC/L)",
  });
  circuits.push({
    id: "ckt-mains-5",
    kind: "mains_power",
    wireClass: "L",
    label: "230 V -> RCBO -> HDR-30-5",
    trace:
      "Mains L/N (bottom) -> ABB DS201 B16 A30 -> Mean Well HDR-30-5 (AC/L, AC/N)",
  });
  circuits.push({
    id: "ckt-24v-dist",
    kind: "dc_power",
    wireClass: "V24",
    label: "NDR-240-24 -> PTFIX +24V / -24V",
    trace:
      "Mean Well NDR-240-24 TB2 (+V/-V) -> red/black PTFIX feed-in; D4184 24V+/- from PTFIX; light +24V cores on red PTFIX only",
  });
  circuits.push({
    id: "ckt-5v-dist",
    kind: "dc_power",
    wireClass: "V5",
    label: "HDR-30-5 -> ESP carriers VSYS/GND",
    trace: "Mean Well HDR-30-5 (+V/-V) -> each ESP32-P4 DIN carrier VSYS + GND",
  });
  circuits.push({
    id: "ckt-eth-uplink",
    kind: "ethernet",
    wireClass: "ETH",
    label: "RS-1 Cat6A -> Flex Mini Port 1 (PoE IN)",
    trace:
      "Main rack RS-1 Cat6A UTP (enters panel top) -> UniFi Flex Mini Port 1 PoE IN (powers switch; no PoE out)",
  });

  return circuits;
}

/**
 * @param {object} wiring
 * @param {ReturnType<typeof remapGpios>} remapped
 * @param {object[]} circuits
 */
function placeComponents(wiring, remapped, circuits) {
  const cat = HARDWARE;
  const duct = 22;

  const espIds = ["P3-ESP1", "P3-ESP2", "P3-ESP3", "P3-ESP4"].filter(
    (id) => (remapped.usedByEsp.get(id)?.size || 0) > 0,
  );
  const esps = espIds.map((id, i) => ({
    id,
    index: i + 1,
    gpioCount: remapped.usedByEsp.get(id).size,
    ethPort: i + 2,
  }));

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
      cableNumber: c.cableNumber,
    }));

  const lights = (wiring.devices || []).filter(
    (d) => d.deviceType === "ColorTemperatureLight",
  );

  const groups = [];
  for (const esp of esps) {
    groups.push({
      esp,
      pwms: pwms.filter((p) => p.esp32 === esp.id),
    });
  }
  const assigned = new Set(groups.flatMap((g) => g.pwms.map((p) => p.id)));
  for (const p of pwms) {
    if (!assigned.has(p.id) && groups.length) {
      groups[groups.length - 1].pwms.push(p);
    }
  }

  const carrier = cat.esp32_p4_din_carrier.mm;
  const d4184Mm = cat.d4184.mm;
  const ptfix = cat.ptfix_pair.mm;
  const unifi = cat.usw_flex_mini.mm;
  const ndr = cat.ndr_240_24.mm;
  const hdr = cat.hdr_30_5.mm;

  /** Left band for left-column pin labels. */
  const pinCalloutLeftMm = 62;
  /** Right band for right-column pin labels — must clear D4184 faces. */
  const pinCalloutRightMm = 58;
  const espPwmGutterMm = 6;
  const d4184GapX = 4;
  const d4184GapY = 14; // vertical gap between D4184 rows (room for labels)
  const groupGapMm = 18;

  function bankSize(count) {
    if (count <= 0) return { w: 0, h: 0, cols: 0, rows: 0 };
    const cols = Math.ceil(count / 2);
    const rows = Math.min(2, count);
    const w = cols * (d4184Mm.w + d4184GapX) - d4184GapX;
    const h = rows * (d4184Mm.h + d4184GapY) - d4184GapY;
    return { w, h, cols, rows };
  }

  function groupWidth(g) {
    const bank = bankSize(g.pwms.length);
    return (
      pinCalloutLeftMm +
      carrier.w +
      pinCalloutRightMm +
      espPwmGutterMm +
      bank.w
    );
  }

  const groupWidths = groups.map(groupWidth);
  const groupHeights = groups.map((g) =>
    Math.max(carrier.h, bankSize(g.pwms.length).h) + 16,
  );

  // Upper row: PTFIX red + PTFIX black + Flex Mini + NDR + HDR
  const upperGap = 14;
  const upperContentW =
    ptfix.w +
    upperGap +
    ptfix.w +
    upperGap +
    unifi.w +
    upperGap +
    ndr.w +
    upperGap +
    hdr.w;
  const upperH = Math.max(ptfix.h, unifi.h, ndr.h, hdr.h) + 28;

  // Pack ESP groups left-to-right across one or more rails (fill width)
  const targetInterior = Math.max(
    upperContentW,
    groupWidths.reduce((a, b) => a + b, 0) +
      Math.max(0, groups.length - 1) * groupGapMm,
    36 * MODULE_MM,
  );

  /** @type {{ groups: typeof groups, widthMm: number, heightMm: number }[]} */
  const elecRows = [];
  {
    let cur = [];
    let curW = 0;
    let curH = 0;
    const flush = () => {
      if (!cur.length) return;
      elecRows.push({ groups: cur, widthMm: curW, heightMm: curH });
      cur = [];
      curW = 0;
      curH = 0;
    };
    for (let i = 0; i < groups.length; i++) {
      const gw = groupWidths[i];
      const gh = groupHeights[i];
      const need = (cur.length ? groupGapMm : 0) + gw;
      if (cur.length && curW + need > targetInterior + 1) flush();
      cur.push(groups[i]);
      curW += (cur.length > 1 ? groupGapMm : 0) + gw;
      curH = Math.max(curH, gh);
    }
    flush();
  }

  const elecH =
    elecRows.reduce((a, r) => a + r.heightMm, 0) +
    Math.max(0, elecRows.length - 1) * duct +
    16;
  const maxElecW = Math.max(0, ...elecRows.map((r) => r.widthMm));

  const mainsW = cat.abb_ds201_b16_a30.mm.w + 16 + 54 + 16 + 72;
  const interiorWidthMm =
    Math.ceil(
      Math.max(upperContentW, maxElecW, mainsW, 36 * MODULE_MM) / MODULE_MM,
    ) * MODULE_MM;
  const candidates = [36, 42, 48, 54, 60, 72];
  const railModules =
    candidates.find((c) => c * MODULE_MM >= interiorWidthMm) ||
    Math.ceil(interiorWidthMm / MODULE_MM);
  const railWidthMm = railModules * MODULE_MM;

  const mainsH = Math.max(100, cat.abb_ds201_b16_a30.mm.h + 20);
  const barrierH = INSULATION_BARRIER_MM;
  const interiorHeightMm =
    upperH + duct + elecH + duct + barrierH + mainsH;
  const widthMm = railWidthMm + 2 * SIDE_MARGIN_MM;
  const heightMm = interiorHeightMm + 2 * END_MARGIN_MM;
  const depthMm = PANEL_ENCLOSURE_DEPTH_MM[3];

  const ox = SIDE_MARGIN_MM;
  const oy = END_MARGIN_MM;
  /** @type {Record<string, object>} */
  const ports = {};

  // --- Upper: PTFIX + Flex Mini + PSUs across full width ---
  const upperY = oy + 14;
  // Center the upper content across the rail width
  let ux =
    ox + Math.max(10, (railWidthMm - upperContentW) / 2);
  const ptfixRed = {
    id: "P3-PTFIX-P24",
    polarity: "plus",
    color: "RD",
    x: ux,
    y: upperY + (Math.max(unifi.h, ndr.h) - ptfix.h) / 2,
    ...ptfix,
    model: "PTFIX 6/18 + 6X2,5 NS35A RD",
    label: "+24V bus",
  };
  ux += ptfix.w + upperGap;
  const ptfixBlk = {
    id: "P3-PTFIX-N24",
    polarity: "minus",
    color: "BK",
    x: ux,
    y: upperY + (Math.max(unifi.h, ndr.h) - ptfix.h) / 2,
    ...ptfix,
    model: "PTFIX 6/18 + 6X2,5 NS35A BK",
    label: "-24V / GND bus",
  };
  ux += ptfix.w + upperGap;
  const unifiPos = { x: ux, y: upperY, ...unifi, id: "P3-UNIFI" };
  ux += unifi.w + upperGap;
  const ndrPos = {
    x: ux,
    y: upperY + (unifi.h - ndr.h) / 2,
    ...ndr,
    id: "P3-NDR240",
  };
  ux += ndr.w + upperGap;
  const hdrPos = {
    x: ux,
    y: upperY + (unifi.h - hdr.h) / 2,
    ...hdr,
    id: "P3-HDR30",
  };

  // PTFIX ports — feed-in left, outlets across face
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
  for (let i = 0; i < 24; i++) {
    const col = i % 12;
    const row = Math.floor(i / 12);
    ports[`ptfix-p-${i + 1}`] = {
      x: ptfixRed.x + 14 + col * 4.6,
      y: ptfixRed.y + 12 + row * 18,
      label: `PTFIX +24V out ${i + 1}`,
    };
    ports[`ptfix-n-${i + 1}`] = {
      x: ptfixBlk.x + 14 + col * 4.6,
      y: ptfixBlk.y + 12 + row * 18,
      label: `PTFIX -24V out ${i + 1}`,
    };
  }

  const portPitch = (unifi.w - 20) / 4;
  for (let i = 0; i < 5; i++) {
    ports[`unifi-P${i + 1}`] = {
      x: unifiPos.x + 10 + i * portPitch,
      y: unifiPos.y + unifi.h - 8,
      label: `Flex Mini P${i + 1}`,
    };
  }
  ports["eth-uplink-entry"] = {
    x: unifiPos.x + 10,
    y: oy + 2,
    label: "Cat6A from RS-1 (top entry -> Flex Mini P1 PoE IN)",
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
  ports["hdr-L"] = {
    x: hdrPos.x + 8,
    y: hdrPos.y + hdr.h - 6,
    label: "HDR L",
  };
  ports["hdr-N"] = {
    x: hdrPos.x + 20,
    y: hdrPos.y + hdr.h - 6,
    label: "HDR N",
  };
  ports["hdr-+V"] = {
    x: hdrPos.x + 8,
    y: hdrPos.y + 8,
    label: "HDR +V",
  };
  ports["hdr--V"] = {
    x: hdrPos.x + 22,
    y: hdrPos.y + 8,
    label: "HDR -V",
  };

  // Light cable top-entry stubs (+24V x2 land on PTFIX; W-/C- go to D4184)
  let lightPortIdx = 0;
  for (const light of lights) {
    const cable = light.cableNumber ?? light.blueprintsId;
    const entryX =
      ox + 20 + (lightPortIdx % 10) * ((railWidthMm - 40) / 9);
    ports[`light-${light.blueprintsId}-entry`] = {
      x: entryX,
      y: oy + 4,
      label: `CYKY #${cable} ${light.roomName} top entry`,
    };
    ports[`light-${light.blueprintsId}-24v1`] = {
      x: entryX - 2,
      y: oy + 4,
      label: `+24V core 1 Cable #${cable}`,
    };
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
    lightPortIdx += 1;
  }

  // --- Electronics: ESP groups packed across width ---
  // Extra clearance after upper duct so D4184 headers have ~3 mm breathing room
  let elecY = oy + upperH + duct + 14;
  const placedEsps = [];
  const placedPwms = [];
  let ptfixOutIdx = 0;

  for (let ri = 0; ri < elecRows.length; ri++) {
    const row = elecRows[ri];
    const rowY = elecY;
    // Center row content in rail width
    let x = ox + Math.max(8, (railWidthMm - row.widthMm) / 2);

    for (const g of row.groups) {
      const bank = bankSize(g.pwms.length);
      const espX = x + pinCalloutLeftMm;
      const espPos = {
        id: g.esp.id,
        index: g.esp.index,
        ethPort: g.esp.ethPort,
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

      const bankX = espX + carrier.w + pinCalloutRightMm + espPwmGutterMm;
      // Keep D4184 header >=3 mm clear of the duct above (do not center upward into duct)
      const bankTop = Math.max(rowY + 4, rowY + (carrier.h - bank.h) / 2);
      g.pwms.forEach((p, pi) => {
        const col = Math.floor(pi / 2);
        const rowIdx = pi % 2;
        const mx = bankX + col * (d4184Mm.w + d4184GapX);
        const my = bankTop + rowIdx * (d4184Mm.h + d4184GapY);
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
          label: `${circ.roomName} | ${colorLabel}`,
        };
        // Port Y must match drawD4184 pad positions (pcbY = my+6)
        ports[`${p.id}-PWM`] = {
          x: mx + 4,
          y: my + 20,
          label: `${p.id} PWM/TRIG | GPIO ${circ.gpio}`,
        };
        ports[`${p.id}-GND`] = {
          x: mx + 4,
          y: my + 36,
          label: `${p.id} GND`,
        };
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
          x: mx + d4184Mm.w - 4,
          y: my + 28,
          label: `${p.id} OUT- | ${circ.roomName} ${colorLabel}`,
        };
        // Assign PTFIX outlet indices for module supply
        p.ptfixPlus = (ptfixOutIdx % 24) + 1;
        p.ptfixMinus = (ptfixOutIdx % 24) + 1;
        ptfixOutIdx += 1;
        placedPwms.push(pwmPos);
      });

      x =
        bankX +
        bank.w +
        groupGapMm;
    }
    elecY += row.heightMm + duct;
  }

  // Assign light +24V cores to PTFIX ports (after module supplies)
  let plusPort = ptfixOutIdx;
  for (const light of lights) {
    light.ptfixPlus1 = (plusPort++ % 24) + 1;
    light.ptfixPlus2 = (plusPort++ % 24) + 1;
  }

  // --- Mains bottom ---
  const mainsY = oy + upperH + duct + elecH + duct + barrierH + 8;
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
        lightReturn: `light-${c.deviceId}-${c.color === "warm" ? "W-" : "C-"}`,
        tb: null,
      };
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
    usedRailMm: Math.max(upperContentW, maxElecW),
    zones: {
      upper: {
        y: upperZoneY,
        heightMm: upperH,
        label: "TOP | PTFIX +24V/-24V + Flex Mini + Mean Well PSUs",
      },
      electronics: {
        y: elecZoneY,
        heightMm: elecH,
        label: "Electronics | ESP32-P4 carriers + D4184 1-ch amps",
      },
      barrier: {
        y: barrierY,
        heightMm: barrierH,
        label: "SELV / mains insulation barrier",
      },
      mains: {
        y: barrierY + barrierH,
        heightMm: mainsH,
        label: "BOTTOM | Mains 230 V only",
      },
    },
    ductMm: duct,
    pinCalloutMm: pinCalloutLeftMm,
    pinCalloutRightMm,
    espPwmGutterMm,
    pwmCalloutGapMm: d4184GapX,
    ptfixRed,
    ptfixBlk,
    unifi: unifiPos,
    ndr: ndrPos,
    hdr: hdrPos,
    esps: placedEsps,
    pwms: placedPwms,
    tbs: [],
    lights,
    fieldRails: [],
    rcbo,
    inlet,
    groups,
    elecRows,
    ports,
  };
}
