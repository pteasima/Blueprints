/**
 * Build a to-scale DIN-rail panel layout from classified fixtures.
 *
 * Vertical zones (bottom → top in the physical box; drawn top→bottom in SVG
 * with Upper / Electronics / Mains labels matching Petr's zoning):
 *   upper: PoE switch + 24 V / 5 V PSUs
 *   electronics: interleaved ESP + PWM amp + TB groups
 *   mains: 230 V MCB/RCD, PE/N bus, inlet, insulation barrier above
 */

import {
  LEGACY_BOARD_MM,
  COMPONENTS,
  DEPTH_CLEARANCE_MM,
  ENCLOSURE_DEPTH_MM,
  END_MARGIN_MM,
  ESP32_P4_PINS,
  ESP_MAX_PWM_CHANNELS,
  INSULATION_BARRIER_MM,
  MIN_ENCLOSURE_DEPTH_MM,
  MODULE_MM,
  PANEL_ENCLOSURE_DEPTH_MM,
  PANEL_ENCLOSURE_OUTER_WIDTH_MM,
  PANEL_ENCLOSURE_SERIES,
  PANEL_ENCLOSURE_WIDTH_FIXED,
  PANEL_META,
  PROVISIONAL_BANNER,
  RAIL_CAPACITY_CANDIDATES,
  RAIL_PITCH_MM,
  SIDE_MARGIN_MM,
} from "./constants.mjs";
import { summarizeFixtures } from "./fixtures.mjs";

/**
 * @param {number} mm
 * @returns {number}
 */
function modulesFor(mm) {
  return Math.ceil(mm / MODULE_MM);
}

/**
 * Pack light PWM channels into 8-ch (preferred) and 4-ch amps.
 * @param {number} channels
 * @returns {{ kind: 'pwm_8ch' | 'pwm_4ch', channels: number }[]}
 */
export function packAmps(channels) {
  /** @type {{ kind: 'pwm_8ch' | 'pwm_4ch', channels: number }[]} */
  const amps = [];
  let left = channels;
  while (left >= 8) {
    amps.push({ kind: "pwm_8ch", channels: 8 });
    left -= 8;
  }
  while (left >= 4) {
    amps.push({ kind: "pwm_4ch", channels: 4 });
    left -= 4;
  }
  if (left > 0) {
    amps.push({ kind: "pwm_4ch", channels: left });
  }
  return amps;
}

/**
 * Assign lights to ESP groups: each ESP drives ≤ ESP_MAX_PWM_CHANNELS.
 * @param {ReturnType<typeof summarizeFixtures>['lights']} lights
 */
function assignLightGroups(lights) {
  /** @type {{ lights: typeof lights, channelCount: number }[]} */
  const groups = [];
  let current = { lights: [], channelCount: 0 };

  for (const light of lights) {
    const need = light.pwmChannels;
    if (current.channelCount + need > ESP_MAX_PWM_CHANNELS && current.lights.length) {
      groups.push(current);
      current = { lights: [], channelCount: 0 };
    }
    // A single light never exceeds max; if somehow over, still place it.
    if (need > ESP_MAX_PWM_CHANNELS && current.lights.length === 0) {
      current.lights.push(light);
      current.channelCount += need;
      groups.push(current);
      current = { lights: [], channelCount: 0 };
      continue;
    }
    if (current.channelCount + need > ESP_MAX_PWM_CHANNELS) {
      groups.push(current);
      current = { lights: [], channelCount: 0 };
    }
    current.lights.push(light);
    current.channelCount += need;
  }
  if (current.lights.length) groups.push(current);
  return groups;
}

/**
 * Round-robin distribute field inputs across ESP groups.
 * @template T
 * @param {T[]} items
 * @param {number} n
 * @returns {T[][]}
 */
function distribute(items, n) {
  const buckets = Array.from({ length: Math.max(n, 1) }, () => /** @type {T[]} */ ([]));
  items.forEach((item, i) => {
    buckets[i % buckets.length].push(item);
  });
  return buckets;
}

/**
 * Build pinout + terminal blocks for one ESP wiring group.
 * @param {object} args
 */
function buildEspGroup(args) {
  const {
    index,
    lights,
    switches,
    blinds,
    sensors,
    channelCount,
  } = args;

  const ampSpecs = packAmps(channelCount);
  const pwmGpios = [...ESP32_P4_PINS.pwmGpios];
  const inputGpios = [...ESP32_P4_PINS.inputGpios];
  /** @type {import('./types.js').PinAssignment[]} */
  const pins = [];
  /** @type {import('./types.js').WireLink[]} */
  const wires = [];
  /** @type {import('./types.js').TerminalBlock[]} */
  const terminals = [];

  let gpioIdx = 0;
  let ampChannelCursor = 0;
  /** @type {{ id: string, kind: string, channels: { index: number; signal: string; gpio: number; lightId: string; cable: string }[] }[]} */
  const amps = ampSpecs.map((spec, ai) => ({
    id: `ESP${index}-PWM${ai + 1}`,
    kind: spec.kind,
    channels: [],
  }));

  for (const light of lights) {
    const cable = light.fixture.cableNumber != null ? `C${light.fixture.cableNumber}` : light.fixture.id;
    const signals = light.cct ? ["PWM_W", "PWM_C"] : ["PWM"];
    /** @type {string[]} */
    const conductors = light.cct
      ? ["V+", "V+", "Warm", "Cool"]
      : ["V+", "Dim"];

    for (const signal of signals) {
      if (gpioIdx >= pwmGpios.length) {
        throw new Error(`ESP${index}: ran out of PWM GPIOs for ${light.fixture.id}`);
      }
      const gpio = pwmGpios[gpioIdx++];
      // Place into next amp with free capacity.
      while (
        ampChannelCursor < amps.length &&
        amps[ampChannelCursor].channels.length >=
          (amps[ampChannelCursor].kind === "pwm_8ch" ? 8 : 4)
      ) {
        ampChannelCursor += 1;
      }
      if (ampChannelCursor >= amps.length) {
        throw new Error(`ESP${index}: amp packing overflow for ${light.fixture.id}`);
      }
      const amp = amps[ampChannelCursor];
      const chIndex = amp.channels.length;
      amp.channels.push({
        index: chIndex,
        signal,
        gpio,
        lightId: light.fixture.id,
        cable,
      });
      pins.push({
        pin: `GPIO${gpio}`,
        gpio,
        signal,
        target: `${amp.id}.IN${chIndex}`,
        fixtureId: light.fixture.id,
        cableNumber: light.fixture.cableNumber,
      });
      wires.push({
        id: `w-${light.fixture.id}-${signal}`,
        from: `ESP${index}.GPIO${gpio}`,
        to: `${amp.id}.IN${chIndex}`,
        signal,
        fixtureId: light.fixture.id,
        cableNumber: light.fixture.cableNumber,
      });
      wires.push({
        id: `w-${light.fixture.id}-${signal}-out`,
        from: `${amp.id}.OUT${chIndex}`,
        to: `TB-${light.fixture.id}`,
        signal,
        fixtureId: light.fixture.id,
        cableNumber: light.fixture.cableNumber,
      });
    }

    terminals.push({
      id: `TB-${light.fixture.id}`,
      kind: "light",
      fixtureId: light.fixture.id,
      cableNumber: light.fixture.cableNumber,
      cableLabel: cable,
      conductors,
      poles: conductors.length,
    });
  }

  function takeInput(signal, fixture, targetLabel) {
    if (!inputGpios.length) {
      throw new Error(`ESP${index}: ran out of input GPIOs for ${fixture.id}`);
    }
    const gpio = inputGpios.shift();
    pins.push({
      pin: `GPIO${gpio}`,
      gpio,
      signal,
      target: targetLabel,
      fixtureId: fixture.id,
      cableNumber: fixture.cableNumber,
    });
    wires.push({
      id: `w-${fixture.id}-${signal}`,
      from: `TB-${fixture.id}`,
      to: `ESP${index}.GPIO${gpio}`,
      signal,
      fixtureId: fixture.id,
      cableNumber: fixture.cableNumber,
    });
    return gpio;
  }

  for (const sw of switches) {
    const f = sw.fixture;
    const cable = f.cableNumber != null ? `C${f.cableNumber}` : f.id;
    if (sw.kind === "switch2") {
      takeInput("SW_UP", f, `${f.id}.UP1`);
      takeInput("SW_DN", f, `${f.id}.DN1`);
      takeInput("SW_UP", f, `${f.id}.UP2`);
      takeInput("SW_DN", f, `${f.id}.DN2`);
      terminals.push({
        id: `TB-${f.id}`,
        kind: "switch",
        fixtureId: f.id,
        cableNumber: f.cableNumber,
        cableLabel: cable,
        conductors: ["UP1", "DN1", "UP2", "DN2", "COM"],
        poles: 5,
      });
    } else {
      takeInput("SW_UP", f, `${f.id}.UP`);
      takeInput("SW_DN", f, `${f.id}.DN`);
      terminals.push({
        id: `TB-${f.id}`,
        kind: "switch",
        fixtureId: f.id,
        cableNumber: f.cableNumber,
        cableLabel: cable,
        conductors: ["UP", "DN", "COM"],
        poles: 3,
      });
    }
  }

  for (const blind of blinds) {
    const f = blind.fixture;
    const cable = f.cableNumber != null ? `C${f.cableNumber}` : f.id;
    takeInput("BLIND_UP", f, `${f.id}.UP`);
    takeInput("BLIND_DN", f, `${f.id}.DN`);
    // Blind motors are 230 V — TB for control sense / aux only on SELV side.
    terminals.push({
      id: `TB-${f.id}`,
      kind: "blind",
      fixtureId: f.id,
      cableNumber: f.cableNumber,
      cableLabel: cable,
      conductors: ["UP", "DN", "COM"],
      poles: 3,
      note: "230 V motor feed on mains; SELV sense/aux here",
    });
  }

  for (const sensor of sensors) {
    const f = sensor.fixture;
    const cable = f.cableNumber != null ? `C${f.cableNumber}` : f.id;
    if (sensor.kind === "door") {
      takeInput("DOOR", f, `${f.id}.NO`);
      terminals.push({
        id: `TB-${f.id}`,
        kind: "door",
        fixtureId: f.id,
        cableNumber: f.cableNumber,
        cableLabel: cable,
        conductors: ["NO", "COM"],
        poles: 2,
      });
    } else {
      takeInput("MMWAVE", f, `${f.id}.UART`);
      terminals.push({
        id: `TB-${f.id}`,
        kind: "mmwave",
        fixtureId: f.id,
        cableNumber: f.cableNumber,
        cableLabel: cable,
        conductors: ["TX", "RX", "GND", "5V"],
        poles: 4,
      });
    }
  }

  // Unused PWM GPIOs stay listed as free on the header.
  while (gpioIdx < pwmGpios.length) {
    const gpio = pwmGpios[gpioIdx++];
    pins.push({
      pin: `GPIO${gpio}`,
      gpio,
      signal: "FREE",
      target: null,
      fixtureId: null,
      cableNumber: null,
    });
  }

  const ampModules = amps.reduce(
    (sum, a) => sum + (COMPONENTS[a.kind].modules || modulesFor(COMPONENTS[a.kind].widthMm)),
    0,
  );
  const espModules = COMPONENTS.esp32_p4.modules;
  const tbPoles = terminals.reduce((s, t) => s + t.poles, 0);
  const tbWidthMm = tbPoles * COMPONENTS.tb.widthMm;
  const groupWidthMm =
    COMPONENTS.esp32_p4.widthMm +
    8 +
    amps.reduce((s, a) => s + COMPONENTS[a.kind].widthMm + 4, 0) +
    8 +
    tbWidthMm;

  return {
    id: `ESP${index}`,
    index,
    ethPort: `P${index}`,
    lights: lights.map((l) => l.fixture.id),
    channelCount,
    amps,
    pins,
    wires,
    terminals,
    modules: espModules + ampModules + modulesFor(tbWidthMm),
    widthMm: groupWidthMm,
    tbWidthMm,
    tbPoles,
  };
}

/**
 * Place modules onto DIN rails of a given module capacity.
 * @param {{ id: string, widthMm: number, kind: string, meta?: object }[]} items
 * @param {number} capacityModules
 * @param {string} [idPrefix]  unique per zone so SVG ids do not collide (`upper-R1`, …)
 */
function packRails(items, capacityModules, idPrefix = "R") {
  const capacityMm = capacityModules * MODULE_MM;
  /** @type {{ id: string, index: number, capacityModules: number, usedMm: number, items: object[] }[]} */
  const rails = [];
  let rail = null;

  const pushRail = () => {
    rail = {
      id: `${idPrefix}-R${rails.length + 1}`,
      index: rails.length,
      capacityModules,
      usedMm: 0,
      items: [],
    };
    rails.push(rail);
  };
  pushRail();

  for (const item of items) {
    const w = item.widthMm;
    if (rail.usedMm + w > capacityMm + 0.01 && rail.items.length) {
      pushRail();
    }
    if (w > capacityMm + 0.01) {
      // Oversized item: still place alone and flag.
      item.overflow = true;
    }
    const x = rail.usedMm;
    rail.items.push({ ...item, xMm: x });
    rail.usedMm += w;
  }
  return rails;
}

/**
 * Pick a rail capacity that keeps the enclosure compact (width × height).
 * Narrow 24M rails explode vertically once a panel has several ESP groups.
 * @param {number} totalElectronicsMm
 * @param {number} groupCount
 * @param {number} upperItemsMm
 * @param {number} mainsItemsMm
 */
function chooseRailCapacity(totalElectronicsMm, groupCount, upperItemsMm, mainsItemsMm) {
  let best = RAIL_CAPACITY_CANDIDATES[0];
  let bestScore = Infinity;
  for (const cap of RAIL_CAPACITY_CANDIDATES) {
    const capacityMm = cap * MODULE_MM;
    const elecRails = Math.max(1, Math.ceil(totalElectronicsMm / capacityMm));
    const upperRails = Math.max(1, Math.ceil(upperItemsMm / capacityMm));
    const mainsRails = Math.max(1, Math.ceil(mainsItemsMm / capacityMm));
    const width = capacityMm + 2 * SIDE_MARGIN_MM;
    const height =
      (elecRails + upperRails + mainsRails) * RAIL_PITCH_MM +
      INSULATION_BARRIER_MM +
      2 * END_MARGIN_MM;
    // Prefer shorter wall cabinets over narrow/tall ones (reach + ergonomics).
    // Soft caps: ≤ 6 electronics rails, width under ~1.05 m.
    const score =
      height * height * 0.55 +
      width * height * 0.45 +
      (elecRails > 6 ? 1e6 : 0) +
      (width > 1050 ? 8e4 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = cap;
    }
  }
  return best;
}

/**
 * @param {object} opts
 * @param {number} opts.panelNumber
 * @param {import('./types.js').PanelFixture[]} opts.fixtures
 * @param {object | null} opts.board  from cables.json boards[]
 */
export function buildPanelLayout({ panelNumber, fixtures, board }) {
  const meta = PANEL_META[panelNumber];
  if (!meta) throw new Error(`Unknown panel ${panelNumber}`);

  const summary = summarizeFixtures(fixtures);
  const lightGroups = assignLightGroups(summary.lights);
  const inputChannels =
    summary.switches.reduce((s, x) => s + x.channels, 0) +
    summary.blinds.reduce((s, x) => s + x.channels, 0) +
    summary.sensors.reduce((s, x) => s + x.channels, 0);
  const espForInputs = Math.ceil(inputChannels / Math.max(1, ESP32_P4_PINS.inputGpios.length));
  const espCount = Math.max(1, lightGroups.length, espForInputs);
  const switchBuckets = distribute(summary.switches, espCount);
  const blindBuckets = distribute(summary.blinds, espCount);
  const sensorBuckets = distribute(summary.sensors, espCount);

  // Ensure we have a bucket per ESP even with zero lights (sensor-only panels).
  while (lightGroups.length < espCount) {
    lightGroups.push({ lights: [], channelCount: 0 });
  }

  const groups = lightGroups.map((g, i) =>
    buildEspGroup({
      index: i + 1,
      lights: g.lights,
      switches: switchBuckets[i] || [],
      blinds: blindBuckets[i] || [],
      sensors: sensorBuckets[i] || [],
      channelCount: Math.max(g.channelCount, g.lights.length ? g.channelCount : 0),
    }),
  );

  // Empty ESP with only field devices still needs the carrier + TBs.
  for (const g of groups) {
    if (g.channelCount === 0 && g.amps.length === 0) {
      // Keep ESP even without amps for switches/sensors.
    }
  }

  // If a panel has no lights and we created a dummy empty group with no devices, drop extras.
  const usedGroups = groups.filter(
    (g) => g.lights.length || g.terminals.length || g.amps.length,
  );
  const finalGroups = usedGroups.length ? usedGroups : groups.slice(0, 1);

  // Re-number eth ports 1..n
  finalGroups.forEach((g, i) => {
    g.index = i + 1;
    g.id = `ESP${i + 1}`;
    g.ethPort = `P${i + 1}`;
  });

  const electronicsItems = [];
  for (const g of finalGroups) {
    electronicsItems.push({
      id: g.id,
      kind: "esp32_p4",
      widthMm: COMPONENTS.esp32_p4.widthMm,
      groupId: g.id,
      label: g.id,
      meta: g,
    });
    electronicsItems.push({ id: `${g.id}-gap1`, kind: "gap", widthMm: 8, groupId: g.id });
    for (const amp of g.amps) {
      electronicsItems.push({
        id: amp.id,
        kind: amp.kind,
        widthMm: COMPONENTS[amp.kind].widthMm,
        groupId: g.id,
        label: amp.id,
        meta: amp,
      });
      electronicsItems.push({ id: `${amp.id}-gap`, kind: "gap", widthMm: 4, groupId: g.id });
    }
    electronicsItems.push({ id: `${g.id}-gap2`, kind: "gap", widthMm: 8, groupId: g.id });
    if (g.tbWidthMm > 0) {
      electronicsItems.push({
        id: `${g.id}-TB`,
        kind: "tb_bank",
        widthMm: g.tbWidthMm,
        groupId: g.id,
        label: `TB×${g.tbPoles}`,
        meta: { terminals: g.terminals },
      });
    }
    // Group separator
    electronicsItems.push({ id: `${g.id}-sep`, kind: "gap", widthMm: 12, groupId: null });
  }

  const totalElectronicsMm = electronicsItems.reduce((s, it) => s + it.widthMm, 0);

  // Upper zone: PoE switch (shelf) + PSUs on a DIN rail.
  const psu24Count = Math.max(1, Math.ceil(summary.pwmChannels / 32)); // rough: ~32 ch per 480 W class PSU
  const upperItems = [];
  upperItems.push({
    id: "POE1",
    kind: "poe_switch",
    widthMm: COMPONENTS.poe_switch.widthMm,
    label: `PoE ${Math.min(finalGroups.length, 4)}P`,
    meta: {
      ports: finalGroups.map((g) => ({ port: g.ethPort, to: g.id })),
      uplink: "UTP in",
      note:
        finalGroups.length > 4
          ? `PROVISIONAL: ${finalGroups.length} ESPs need a switch with ≥${finalGroups.length} PoE ports`
          : null,
    },
  });
  upperItems.push({ id: "upper-gap1", kind: "gap", widthMm: 10 });
  for (let i = 0; i < psu24Count; i++) {
    upperItems.push({
      id: `PSU24-${i + 1}`,
      kind: "psu_24v",
      widthMm: COMPONENTS.psu_24v.widthMm,
      label: "24 V",
    });
    upperItems.push({ id: `psu24-gap-${i}`, kind: "gap", widthMm: 6 });
  }
  upperItems.push({
    id: "PSU5-1",
    kind: "psu_5v",
    widthMm: COMPONENTS.psu_5v.widthMm,
    label: "5 V",
  });

  // Mains zone
  const mainsItems = [
    { id: "INLET", kind: "mains_inlet", widthMm: COMPONENTS.mains_inlet.widthMm, label: "L/N/PE in" },
    { id: "RCD1", kind: "rcd_2p", widthMm: COMPONENTS.rcd_2p.widthMm, label: "RCD" },
    { id: "MCB1", kind: "mcb_1p", widthMm: COMPONENTS.mcb_1p.widthMm, label: "MCB PSU" },
    { id: "MCB2", kind: "mcb_1p", widthMm: COMPONENTS.mcb_1p.widthMm, label: "MCB aux" },
    { id: "PE1", kind: "pe_bus", widthMm: COMPONENTS.pe_bus.widthMm, label: "PE" },
    { id: "N1", kind: "n_bus", widthMm: COMPONENTS.n_bus.widthMm, label: "N" },
  ];
  // One MCB per blind motor (230 V).
  summary.blinds.forEach((b, i) => {
    mainsItems.push({
      id: `MCB-B${i + 1}`,
      kind: "mcb_1p",
      widthMm: COMPONENTS.mcb_1p.widthMm,
      label: `MCB ${b.fixture.id}`,
      meta: { fixtureId: b.fixture.id },
    });
  });
  // Heated gutters on panel.
  summary.other
    .filter((o) => o.kind === "gutter")
    .forEach((o, i) => {
      mainsItems.push({
        id: `MCB-O${i + 1}`,
        kind: "mcb_1p",
        widthMm: COMPONENTS.mcb_1p.widthMm,
        label: `MCB ${o.fixture.id}`,
        meta: { fixtureId: o.fixture.id },
      });
    });

  const upperMm = upperItems.reduce((s, it) => s + it.widthMm, 0);
  const mainsMm = mainsItems.reduce((s, it) => s + it.widthMm, 0);
  const fixedOuter = PANEL_ENCLOSURE_WIDTH_FIXED[panelNumber]
    ? PANEL_ENCLOSURE_OUTER_WIDTH_MM[panelNumber]
    : null;
  const railCapacity = fixedOuter
    ? Math.floor((fixedOuter - 2 * SIDE_MARGIN_MM) / MODULE_MM)
    : chooseRailCapacity(
        totalElectronicsMm,
        finalGroups.length,
        upperMm,
        mainsMm,
      );
  const electronicsRails = packRails(
    electronicsItems.filter((it) => it.kind !== "gap" || it.widthMm > 0),
    railCapacity,
    "elec",
  );
  const upperRails = packRails(
    upperItems.filter((it) => it.kind !== "gap"),
    railCapacity,
    "upper",
  );
  const mainsRails = packRails(mainsItems, railCapacity, "mains");

  const exteriorWidthMm = fixedOuter ?? railCapacity * MODULE_MM + 2 * SIDE_MARGIN_MM;
  const interiorWidthMm = exteriorWidthMm - 2 * SIDE_MARGIN_MM;
  const railWidthMm = interiorWidthMm;

  const upperRailCount = upperRails.length;
  const electronicsRailCount = electronicsRails.length;
  const mainsRailCount = mainsRails.length;

  // Zone heights: each rail row consumes RAIL_PITCH_MM; barrier separate.
  // Pinout / TB detail cards are drawn outside the enclosure on the SVG
  // (documentation), so they do not inflate the physical box size.
  const detailCardMm = Math.max(
    96,
    Math.min(
      150,
      70 +
        Math.ceil(
          Math.max(...finalGroups.map((g) => g.pins.filter((p) => p.signal !== "FREE").length), 8) /
            14,
        ) *
          40,
    ),
  );
  const detailHeightMm = finalGroups.length * detailCardMm;

  const upperHeightMm = upperRailCount * RAIL_PITCH_MM;
  const electronicsHeightMm = electronicsRailCount * RAIL_PITCH_MM;
  const mainsHeightMm = mainsRailCount * RAIL_PITCH_MM;
  const interiorHeightMm =
    upperHeightMm + electronicsHeightMm + mainsHeightMm + INSULATION_BARRIER_MM;
  const exteriorHeightMm = interiorHeightMm + 2 * END_MARGIN_MM;

  const legacy = LEGACY_BOARD_MM;
  const enclosureDepthMm = PANEL_ENCLOSURE_DEPTH_MM[panelNumber] ?? ENCLOSURE_DEPTH_MM;
  const seriesNote = PANEL_ENCLOSURE_SERIES[panelNumber] || "";
  const requiredDepthMm = MIN_ENCLOSURE_DEPTH_MM;
  const depthCheck = {
    enclosureDepthMm,
    requiredMm: requiredDepthMm,
    ok: enclosureDepthMm + 1e-6 >= requiredDepthMm,
    seriesNote,
    ...DEPTH_CLEARANCE_MM,
  };
  // Prefer matching the live board box (metres) when present; else compare
  // against the old 550×900 guess for the sizeNote only.
  let boardSynced = false;
  if (board && Number(board.Width) > 0 && Number(board.Height) > 0) {
    const bw = Math.round(Number(board.Width) * 1000);
    const bh = Math.round(Number(board.Height) * 1000);
    const bd = Math.round(Number(board.Depth || 0) * 1000);
    boardSynced =
      Math.abs(bw - exteriorWidthMm) <= 1 &&
      Math.abs(bh - exteriorHeightMm) <= 1 &&
      Math.abs(bd - enclosureDepthMm) <= 1;
  }
  const sizeNote = boardSynced
    ? `Provisional DIN enclosure ${exteriorWidthMm}×${exteriorHeightMm}×${enclosureDepthMm} mm (${seriesNote}); 3D board box Width/Height/Depth synced (replaces legacy ${legacy.width}×${legacy.height}×${legacy.depth} mm guess)`
    : board
      ? `Provisional DIN enclosure ${exteriorWidthMm}×${exteriorHeightMm}×${enclosureDepthMm} mm (${seriesNote}); 3D board box differs — re-sync cable-routes.yaml`
      : `Provisional DIN enclosure ${exteriorWidthMm}×${exteriorHeightMm}×${enclosureDepthMm} mm (${seriesNote}; no wall board yet; legacy guess was ${legacy.width}×${legacy.height} mm)`;

  const dinModulesUsed = [...upperRails, ...electronicsRails, ...mainsRails].reduce(
    (s, r) => s + Math.ceil(r.usedMm / MODULE_MM),
    0,
  );
  const dinModulesCapacity =
    (upperRailCount + electronicsRailCount + mainsRailCount) * railCapacity;

  // Collect GPIO conflict check across groups.
  const gpioUsage = new Map();
  /** @type {string[]} */
  const gpioConflicts = [];
  for (const g of finalGroups) {
    for (const p of g.pins) {
      if (p.signal === "FREE" || p.gpio == null) continue;
      const key = `${g.id}:${p.gpio}`;
      if (gpioUsage.has(key)) {
        gpioConflicts.push(`${key} used by ${gpioUsage.get(key)} and ${p.fixtureId}`);
      } else {
        gpioUsage.set(key, p.fixtureId);
      }
    }
  }

  // Overlap check on rails
  /** @type {string[]} */
  const overlaps = [];
  for (const rail of [...upperRails, ...electronicsRails, ...mainsRails]) {
    const sorted = [...rail.items].sort((a, b) => a.xMm - b.xMm);
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const cur = sorted[i];
      if (cur.xMm < prev.xMm + prev.widthMm - 0.01) {
        overlaps.push(`${rail.id}: ${prev.id} overlaps ${cur.id}`);
      }
    }
    if (rail.usedMm > rail.capacityModules * MODULE_MM + 0.01) {
      overlaps.push(`${rail.id}: used ${rail.usedMm} mm > capacity ${rail.capacityModules * MODULE_MM} mm`);
    }
  }

  const placement =
    board && !meta.placementOpen
      ? {
          origin: board.Origin,
          elevation: board.Elevation,
          refDirection: board.RefDirection,
          boardId: board.id,
          // Prefer computed enclosure for the schematic plane + commercial depth.
          widthM: exteriorWidthMm / 1000,
          heightM: exteriorHeightMm / 1000,
          depthM: enclosureDepthMm / 1000,
          // Size remains provisional (BOM not final); boardSynced means 3D box matches mm.
          provisionalSize: true,
          boardSynced,
        }
      : {
          origin: null,
          elevation: null,
          refDirection: null,
          boardId: null,
          widthM: exteriorWidthMm / 1000,
          heightM: exteriorHeightMm / 1000,
          depthM: enclosureDepthMm / 1000,
          provisionalSize: true,
          boardSynced: false,
          open: "Wall coordinates not modelled yet (CableRoutes.md).",
        };

  return {
    version: 1,
    provisional: true,
    banner: PROVISIONAL_BANNER,
    panel: panelNumber,
    meta,
    summary: {
      fixtures: fixtures.length,
      lights: summary.lights.length,
      switches: summary.switches.length + summary.blinds.length, // keep blinds separate below
      switchDevices: summary.switches.length,
      blinds: summary.blinds.length,
      sensors: summary.sensors.length,
      other: summary.other.length,
      pwmChannels: summary.pwmChannels,
      espCount: finalGroups.length,
      pwmAmps: finalGroups.reduce((s, g) => s + g.amps.length, 0),
      dinModulesUsed,
      dinModulesCapacity,
      enclosure: {
        widthMm: exteriorWidthMm,
        heightMm: exteriorHeightMm,
        depthMm: enclosureDepthMm,
        interiorWidthMm,
        interiorHeightMm,
        depthCheck,
        seriesNote,
      },
      sizeNote,
      assumedBoardMm: legacy,
      boardSynced,
    },
    zones: {
      upper: {
        id: "upper",
        label: "Upper · PoE + PSUs",
        heightMm: upperHeightMm,
        rails: upperRails,
      },
      electronics: {
        id: "electronics",
        label: "Electronics · ESP / PWM / TB",
        heightMm: electronicsHeightMm,
        railsHeightMm: electronicsRailCount * RAIL_PITCH_MM,
        detailHeightMm,
        detailCardMm,
        rails: electronicsRails,
      },
      mains: {
        id: "mains",
        label: "Mains · 230 V",
        heightMm: mainsHeightMm,
        rails: mainsRails,
      },
      barrier: {
        id: "barrier",
        label: "Insulation barrier (mains ↔ SELV)",
        heightMm: INSULATION_BARRIER_MM,
      },
    },
    rail: {
      capacityModules: railCapacity,
      widthMm: railWidthMm,
      pitchMm: RAIL_PITCH_MM,
      profileMm: 35,
      moduleMm: MODULE_MM,
    },
    groups: finalGroups,
    fixtures: fixtures.map((f) => ({
      id: f.id,
      deviceCode: f.deviceCode,
      cableNumber: f.cableNumber,
      cableSpec: f.cableSpec,
    })),
    placement,
    checks: {
      gpioConflicts,
      overlaps,
      overflows: [...upperRails, ...electronicsRails, ...mainsRails].flatMap((r) =>
        r.items.filter((it) => it.overflow).map((it) => `${r.id}:${it.id}`),
      ),
      allIndoorLightsWired: summary.lights.every((l) =>
        finalGroups.some((g) => g.lights.includes(l.fixture.id)),
      ),
    },
  };
}

/**
 * @param {ReturnType<typeof buildPanelLayout>} layout
 */
export function layoutToYamlObject(layout) {
  return {
    version: layout.version,
    provisional: layout.provisional,
    banner: layout.banner,
    panel: layout.panel,
    name: layout.meta.name,
    room: layout.meta.room,
    boardId: layout.meta.boardId,
    wall: layout.meta.wall,
    wallFace: layout.meta.wallFace,
    placementOpen: layout.meta.placementOpen,
    summary: layout.summary,
    rail: layout.rail,
    placement: layout.placement,
    zones: {
      upper: {
        label: layout.zones.upper.label,
        heightMm: layout.zones.upper.heightMm,
        rails: layout.zones.upper.rails.map(simplifyRail),
      },
      electronics: {
        label: layout.zones.electronics.label,
        heightMm: layout.zones.electronics.heightMm,
        rails: layout.zones.electronics.rails.map(simplifyRail),
      },
      barrier: layout.zones.barrier,
      mains: {
        label: layout.zones.mains.label,
        heightMm: layout.zones.mains.heightMm,
        rails: layout.zones.mains.rails.map(simplifyRail),
      },
    },
    groups: layout.groups.map((g) => ({
      id: g.id,
      ethPort: g.ethPort,
      channelCount: g.channelCount,
      lights: g.lights,
      amps: g.amps.map((a) => ({
        id: a.id,
        kind: a.kind,
        channels: a.channels,
      })),
      pins: g.pins,
      terminals: g.terminals,
      wires: g.wires,
    })),
    fixtures: layout.fixtures,
    checks: layout.checks,
  };
}

function simplifyRail(rail) {
  return {
    id: rail.id,
    capacityModules: rail.capacityModules,
    usedMm: Math.round(rail.usedMm * 10) / 10,
    items: rail.items.map((it) => ({
      id: it.id,
      kind: it.kind,
      xMm: Math.round(it.xMm * 10) / 10,
      widthMm: Math.round(it.widthMm * 10) / 10,
      label: it.label || it.id,
      groupId: it.groupId || null,
    })),
  };
}
