import {
  HARDWARE,
  gpioHeaderSide,
} from "./catalogue.mjs";
import {
  END_MARGIN_MM,
  INSULATION_BARRIER_MM,
  MODULE_MM,
  PANEL_ENCLOSURE_DEPTH_MM,
  PANEL_ENCLOSURE_OUTER_WIDTH_MM,
  PANEL_ENCLOSURE_SERIES,
  SIDE_MARGIN_MM,
} from "../constants.mjs";
import {
  M457V_COUNT_BY_PANEL,
  buildPsuMembership,
  psuSkuToKey,
} from "./config.mjs";
import { assignEth, isPwmLight, pwmColorLabel } from "./circuits.mjs";export function placeComponents(panelNumber, wiring, remapped, circuits, cfg) {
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

  // Lighting PWM only — blinds drive M457V IN directly (no D4184 coil drivers).
  const driveCircuits = circuits.filter((c) => c.kind === "pwm_drive");
  const pwms = driveCircuits.map((c, i) => {
    const mem = membership.byLight.get(c.deviceId) || null;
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
      coil: null,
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
  const m457vMm = cat.hadex_m457v.mm;
  const wagoCarrier = cat.wago_221_din_carrier.mm;
  const m457vCount = M457V_COUNT_BY_PANEL[panelNumber] || 0;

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

  // Primary mains packing. WAGO 221 is AC-only and stays in the mains zone,
  // but when several M457Vs would not fit after RCBO/inlet/socket/WAGO, defer
  // WAGO to the tail of the same rail (still below the SELV barrier) so the
  // modules share one DIN row. Packed 2× M457V = 2×147 + 8 mm gap = 302 mm.
  const m457vGap = 8;
  const m457vRowW = (n) =>
    n <= 0 ? 0 : n * m457vMm.w + Math.max(0, n - 1) * m457vGap;
  const packedM457vW = m457vRowW(m457vCount);
  const usedBeforeSocket =
    10 +
    cfg.rcboCount * (cat.abb_ds201_b16_a30.mm.w + 8) +
    12 +
    54 + // mains inlet block
    12 +
    socketMm.w;
  // Gap socket → first M457V (tighten to 8 mm when WAGO is deferred to the tail).
  let gapSocketToRelays = 22;
  const wagoInline =
    cfg.psuCount > 1 ? 12 + wagoCarrier.w : 0;
  const freeWithInlineWago =
    railWidthMm - (usedBeforeSocket + wagoInline + gapSocketToRelays);
  let deferWagoAfterM457v = false;
  if (m457vCount > 0 && packedM457vW > freeWithInlineWago + 0.5) {
    // Try deferring WAGO: socket → M457Vs → WAGO on the same rail.
    gapSocketToRelays = 8;
    const freeDeferred =
      railWidthMm - (usedBeforeSocket + gapSocketToRelays);
    const wagoTail = cfg.psuCount > 1 ? m457vGap + wagoCarrier.w : 0;
    if (packedM457vW + wagoTail <= freeDeferred + 0.5) {
      deferWagoAfterM457v = true;
    }
  }
  const freeOnPrimaryMains = deferWagoAfterM457v
    ? railWidthMm - (usedBeforeSocket + gapSocketToRelays)
    : railWidthMm - (usedBeforeSocket + wagoInline + gapSocketToRelays);
  let m457vOnPrimary = 0;
  let remaining = freeOnPrimaryMains;
  // When WAGO is deferred, reserve its tail width so modules do not steal it.
  if (deferWagoAfterM457v && cfg.psuCount > 1) {
    remaining -= m457vGap + wagoCarrier.w;
  }
  for (let i = 0; i < m457vCount; i++) {
    const need = m457vMm.w + (m457vOnPrimary > 0 ? m457vGap : 0);
    if (need <= remaining + 0.5) {
      m457vOnPrimary += 1;
      remaining -= need;
    } else break;
  }
  const m457vOnSecondary = m457vCount - m457vOnPrimary;
  const needsM457vSecondaryRail = m457vOnSecondary > 0;

  const mainsContentH = Math.max(
    cat.abb_ds201_b16_a30.mm.h,
    socketMm.h,
    m457vCount ? m457vMm.h : 0,
    cfg.psuCount > 1 ? wagoCarrier.h : 0,
  );
  // Panel 3 keeps the approved 99 mm mains band (socket 75 mm fits).
  // RS-2 (and any panel that cannot fit all M457Vs on one rail) gets a second
  // DIN row inside the mains zone for the overflow module(s).
  const mainsH =
    panelNumber === 3
      ? Math.max(95, cat.abb_ds201_b16_a30.mm.h + 14)
      : needsM457vSecondaryRail
        ? Math.max(
            95,
            mainsContentH + 16 + duct + m457vMm.h + 12,
          )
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

  const relays = relayModules;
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

  const deepest = Math.max(ndr.d, socketMm.d, m457vCount ? m457vMm.d : 0);
  const depthCheck = {
    enclosureDepthMm: depthMm,
    mountingPlateMm: 2,
    dinRailMm: 7.5,
    deepestComponentMm: deepest,
    deepestComponentLabel: cat[cfg.psuKey].model,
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
          ? needsM457vSecondaryRail
            ? "BOTTOM | Mains 230 V + M457V blind relays (2 DIN rails) + service socket"
            : "BOTTOM | Mains 230 V + M457V blind relays + service socket"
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
