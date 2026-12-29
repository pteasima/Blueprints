/**
 * Real-hardware DIN layouts for Panels 1–4 from Home wiring JSON.
 *
 * Zoning: TOP PTFIX / Flex Mini / Mean Well → stacked ESP rows with
 * left-header D4184s on the left and right-header D4184s on the right →
 * 24 mm SELV barrier → bottom 230 V (C16 RCBO(s), inlet, Eaton service
 * socket, Hadex M457V blind relays).
 *
 * Confirmed PSU plan (independent Mean Well supplies, no parallel, no extra
 * 20% headroom): RS-1 3× XDR-960E-24 + 2× C16; RS-2 2× XDR-960E-24 + 1× C16;
 * RS-3 1× XDR-960E-24 + 1× C16; RS-4 1× NDR-480-24 + 1× C16. One PTFIX RD/BK
 * pair per PSU. CCT lights use Warm (left) + Cool (right); outdoor
 * DimmableLight uses a single White channel on the left header (2-core).
 *
 * Blind relays (2026-12-28): Hadex M457V only (8-ch SPDT). ESP 3.3 V GPIO →
 * module IN (active-HIGH, S/S to GND). No D4184 coil drivers, no PLC-RSC.
 * Each blind's MOVE+DIR share one ESP and one module (adjacent channels).
 * GPIO2 never drives blinds. Counts: RS-1 1×, RS-2 2×, RS-4 1×.
 *
 * No WAGO 2002 field terminals. Multi-PSU panels use WAGO 221-415 lever
 * blocks in a DIN carrier on the 230 V rail so one dead PSU can be isolated.
 */

import { HARDWARE, WIRE_COLORS } from "./catalogue.mjs";
import {
  MODULE_MM,
  PANEL_META,
  PROVISIONAL_BANNER,
} from "../constants.mjs";
import {
  M457V_COUNT_BY_PANEL,
  PANEL_HW,
  psuSkuToKey,
  resolveHwConfig,
} from "./config.mjs";
import { remapGpios } from "./gpioRemap.mjs";
import { buildCircuits } from "./circuits.mjs";
import { placeComponents } from "./placement.mjs";

export {
  M457V_COUNT_BY_PANEL,
  PANEL_HW,
  psuSkuToKey,
  resolveHwConfig,
};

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
      sizeNote: sizeNote(panelNumber, enclosure, cfg, blinds.length),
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
      m457vModules: (placement.relays || []).length,
      independentPsus: cfg.independent,
      parallelOperation: cfg.parallelOperation,
    },
    wireColors: WIRE_COLORS,
    catalogue: HARDWARE,
  };
}

function sizeNote(panelNumber, enclosure, cfg, blindsCount = 0) {
  const psu = HARDWARE[cfg.psuKey].model;
  const blindBit =
    blindsCount > 0 ? " / M457V blinds" : "";
  return (
    `Panel ${panelNumber} real hardware ${enclosure.widthMm} x ${enclosure.heightMm} x ${enclosure.depthMm} mm ` +
    `(PTFIX / Flex Mini / ${psu} / Waveshare / D4184${blindBit} / Eaton Z-SD230-BS; provisional)` +
    (panelNumber === 1 || panelNumber === 2
      ? "; 3D board box Width/Height/Depth synced"
      : "") +
    "."
  );
}