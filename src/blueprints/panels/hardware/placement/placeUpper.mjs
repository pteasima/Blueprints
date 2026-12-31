import { psuSkuToKey } from "../config.mjs";

export function placeUpper({
  cfg,
  prefix,
  cat,
  ptfix,
  unifi,
  ndr,
  hdr,
  oy,
  ox,
  railWidthMm,
  singleUpperW,
  upperGap,
  ptfixRowW,
  psuRowW,
  psuGap,
  ptfixGap,
  duct,
  ports,
  lights,
  membership,
  lightPortIdxStart,
}) {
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

  let lightPortIdx = lightPortIdxStart;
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

  return {
    ptfixReds,
    ptfixBlks,
    unifis,
    ndrs,
    ptfixRed,
    ptfixBlk,
    unifiPos,
    ndrPos,
    hdrPos,
  };
}