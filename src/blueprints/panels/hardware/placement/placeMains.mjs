export function placeMains({
  panelNumber,
  prefix,
  cat,
  cfg,
  circuits,
  blinds,
  oy,
  ox,
  railWidthMm,
  upperH,
  duct,
  elecH,
  barrierH,
  socketMm,
  m457vMm,
  wagoCarrier,
  m457vCount,
  m457vGap,
  gapSocketToRelays,
  deferWagoAfterM457v,
  m457vOnPrimary,
  needsM457vSecondaryRail,
  ports,
}) {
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

  // Assign blinds to M457V modules: 4 blinds (8 channels) per module.
  // Prefer packing blinds that share an ESP onto the same module.
  const blindIds = blinds.map((b) => b.blueprintsId);
  const blindEsp = new Map();
  for (const id of blindIds) {
    const moveC = circuits.find(
      (c) => c.kind === "blind_coil" && c.deviceId === id && c.coil === "MOVE",
    );
    blindEsp.set(id, moveC?.esp32 || null);
  }
  const sortedBlindIds = [...blindIds].sort((a, b) => {
    const ea = blindEsp.get(a) || "";
    const eb = blindEsp.get(b) || "";
    if (ea !== eb) return ea.localeCompare(eb);
    return a.localeCompare(b);
  });
  if (m457vCount > 0 && sortedBlindIds.length > m457vCount * 4) {
    throw new Error(
      `Panel ${panelNumber}: ${sortedBlindIds.length} blinds need more than ${m457vCount}x M457V`,
    );
  }

  /** @type {Array<object>} */
  const relayModules = [];
  for (let mi = 0; mi < m457vCount; mi++) {
    const slice = sortedBlindIds.slice(mi * 4, mi * 4 + 4);
    const channels = {};
    let ch = 1;
    for (const blindId of slice) {
      channels[blindId] = { MOVE: ch, DIR: ch + 1 };
      ch += 2;
    }
    relayModules.push({
      id: `${prefix}-M457V-${mi + 1}`,
      index: mi + 1,
      model: cat.hadex_m457v.model,
      label: `M457V #${mi + 1}`,
      blinds: slice,
      channels,
      pendingBenchTest: cat.hadex_m457v.pendingBenchTest,
      ...m457vMm,
    });
  }

  // WAGO 221 stays in the mains zone. Default: after the socket. When both
  // M457Vs would not fit, place modules first and park WAGO at the rail tail.
  let wago221 = null;
  function placeWago221(x) {
    wago221 = {
      id: `${prefix}-WAGO221`,
      x,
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
  if (cfg.psuCount > 1 && !deferWagoAfterM457v) {
    placeWago221(socket.x + socket.w + 12);
  }

  // Physical placement: fill primary mains rail first; overflow to a second
  // DIN rail below the RCBO/socket row (still inside the mains zone).
  const primaryStartX = deferWagoAfterM457v
    ? socket.x + socket.w + gapSocketToRelays
    : (wago221 ? wago221.x + wago221.w : socket.x + socket.w) +
      gapSocketToRelays;
  let rx = primaryStartX;
  let secondaryRx = ox + 10;
  const primaryRailY = mainsY + (rcbo.h - m457vMm.h) / 2;
  const secondaryRailY = mainsY + Math.max(rcbo.h, socketMm.h) + duct;
  let placedOnPrimary = 0;

  for (const mod of relayModules) {
    const onPrimary =
      placedOnPrimary < m457vOnPrimary &&
      rx + mod.w <= ox + railWidthMm + 0.5;
    if (onPrimary) {
      mod.x = rx;
      mod.y = primaryRailY;
      mod.rail = "primary";
      rx += mod.w + m457vGap;
      placedOnPrimary += 1;
    } else {
      if (!needsM457vSecondaryRail) {
        throw new Error(
          `Panel ${panelNumber}: ${mod.id} needs a second mains rail but mains zone was not expanded`,
        );
      }
      mod.x = secondaryRx;
      mod.y = secondaryRailY;
      mod.rail = "secondary";
      secondaryRx += mod.w + m457vGap;
    }
    ports[`${mod.id}-24V+`] = {
      x: mod.x + 12,
      y: mod.y + 8,
      label: `${mod.id} +24 V`,
    };
    ports[`${mod.id}-24V-`] = {
      x: mod.x + 28,
      y: mod.y + 8,
      label: `${mod.id} GND / S/S`,
    };
    for (const [blindId, pair] of Object.entries(mod.channels)) {
      for (const [coil, channel] of Object.entries(pair)) {
        const key = `${mod.id}-IN${channel}`;
        const col = (channel - 1) % 4;
        const row = Math.floor((channel - 1) / 4);
        ports[key] = {
          x: mod.x + 40 + col * 24,
          y: mod.y + 28 + row * 28,
          label: `${mod.id} IN${channel} ${blindId} ${coil}`,
        };
      }
    }
  }

  if (cfg.psuCount > 1 && deferWagoAfterM457v) {
    // Trim the trailing module gap, then park WAGO at the rail tail.
    const afterMods = placedOnPrimary > 0 ? rx - m457vGap : primaryStartX;
    placeWago221(afterMods + m457vGap);
    if (wago221.x + wago221.w > ox + railWidthMm + 1) {
      throw new Error(
        `Panel ${panelNumber}: deferred WAGO 221 does not fit after M457V ` +
          `(x=${wago221.x} w=${wago221.w} railEnd=${ox + railWidthMm})`,
      );
    }
    rx = Math.max(rx, wago221.x + wago221.w);
  }

  // Wire blind circuits to module IN channels; enforce same-ESP invariant.
  for (const mod of relayModules) {
    for (const blindId of mod.blinds) {
      const pair = mod.channels[blindId];
      for (const coil of ["MOVE", "DIR"]) {
        const c = circuits.find(
          (x) =>
            x.kind === "blind_coil" &&
            x.deviceId === blindId &&
            x.coil === coil,
        );
        if (!c) continue;
        c.relayModule = mod.id;
        c.relayChannel = pair[coil];
        c.relayId = mod.id;
        c.label = `${c.esp32.replace(`${prefix}-`, "")} GPIO ${c.gpio} -> ${mod.id} IN${pair[coil]} ${coil} -> ${c.roomName} ${blindId}`;
        c.trace = [
          `${c.esp32} GPIO ${c.gpio} (pin ${c.headerPin})`,
          `${mod.id} IN${pair[coil]} ${coil} (active-HIGH 3.3 V, pending bench test)`,
          `${blindId} | ${c.roomName} | MOVE NO->DIR COM | NC=DN / NO=UP`,
        ].join(" -> ");
      }
      const moveC = circuits.find(
        (x) =>
          x.kind === "blind_coil" &&
          x.deviceId === blindId &&
          x.coil === "MOVE",
      );
      const dirC = circuits.find(
        (x) =>
          x.kind === "blind_coil" &&
          x.deviceId === blindId &&
          x.coil === "DIR",
      );
      if (moveC && dirC && moveC.esp32 !== dirC.esp32) {
        throw new Error(
          `Blind ${blindId} MOVE/DIR split across ${moveC.esp32} and ${dirC.esp32}`,
        );
      }
      if (moveC && dirC && moveC.relayModule !== dirC.relayModule) {
        throw new Error(
          `Blind ${blindId} MOVE/DIR split across modules ${moveC.relayModule} / ${dirC.relayModule}`,
        );
      }
    }
  }

  const mainsUsed = Math.max(
    rx - (ox + 10),
    secondaryRx - (ox + 10),
    primaryStartX - (ox + 10),
  );
  if (mainsUsed > railWidthMm + 8 && !needsM457vSecondaryRail) {
    throw new Error(
      `Panel ${panelNumber} mains rail overflow ${mainsUsed} > ${railWidthMm}`,
    );
  }
  for (const mod of relayModules) {
    if (mod.x + mod.w > ox + railWidthMm + 1) {
      throw new Error(
        `Panel ${panelNumber}: ${mod.id} does not fit on rail (x=${mod.x} w=${mod.w})`,
      );
    }
  }

  return {
    rcbo,
    rcbos,
    inlet,
    socket,
    wago221,
    relays: relayModules,
    mainsUsed,
  };
}

export function assignCircuitPorts(circuits) {
  for (const c of circuits) {
    if (c.kind === "pwm_drive") {
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        ampIn: `${c.pwmModule}-PWM`,
        ampGnd: `${c.pwmModule}-GND`,
        ampOut: `${c.pwmModule}-OUT-`,
        lightReturn: `light-${c.deviceId}-${
          c.color === "cool" ? "C-" : c.color === "white" ? "L-" : "W-"
        }`,
        tb: null,
        relay: null,
      };
    } else if (c.kind === "blind_coil") {
      c.ports = {
        esp: `${c.esp32}-pin${c.headerPin}`,
        ampIn: null,
        ampGnd: null,
        ampOut: null,
        lightReturn: null,
        tb: null,
        relay:
          c.relayModule && c.relayChannel
            ? `${c.relayModule}-IN${c.relayChannel}`
            : null,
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
}