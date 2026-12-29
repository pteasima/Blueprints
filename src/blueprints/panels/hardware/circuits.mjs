import { HARDWARE } from "./catalogue.mjs";

export function isPwmLight(dev) {
  return (
    dev?.deviceType === "ColorTemperatureLight" ||
    dev?.deviceType === "DimmableLight"
  );
}

export function pwmColorLabel(color) {
  if (color === "cool") return "Cool";
  if (color === "white") return "White";
  return "Warm";
}export function assignEth(cfg, espIndex) {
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

export function buildCircuits(panelNumber, devices, remapped, cfg) {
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
          // Filled in placeComponents once M457V channel slots are assigned.
          relayModule: null,
          relayChannel: null,
          pwmModule: null,
          amps: 0.0012,
          watts: 0.004,
          wireClass: isMove ? "BLIND_UP" : "BLIND_DN",
          outClass: "V24",
          label: `${map.esp32.replace(`${prefix}-`, "")} GPIO ${map.gpio} -> M457V ${coil} -> ${dev.roomName} ${dev.blueprintsId}`,
          trace: [
            `${map.esp32} GPIO ${map.gpio} (pin ${map.headerPin})`,
            `M457V IN ${coil} (active-HIGH 3.3 V, pending bench test)`,
            `${dev.blueprintsId} | ${dev.roomName} | ${coil} | MOVE NO->DIR COM | NC=DN / NO=UP`,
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
