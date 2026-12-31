import { pwmColorLabel } from "../circuits.mjs";

export function placeElectronics({
  cat,
  esps,
  elecRows,
  oy,
  ox,
  railWidthMm,
  upperH,
  duct,
  carrier,
  d4184Mm,
  d4184GapX,
  d4184GapY,
  pinCalloutLeftMm,
  pinCalloutRightMm,
  espPwmGutterMm,
  bankSize,
  ports,
  lights,
  membership,
}) {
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
      const colorLabel = pwmColorLabel(circ.color);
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
        coil: null,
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

  return { placedEsps, placedPwms, elecRowMeta };
}