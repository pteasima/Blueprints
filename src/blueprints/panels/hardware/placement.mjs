import { HARDWARE } from "./catalogue.mjs";
import {
  END_MARGIN_MM,
  PANEL_ENCLOSURE_SERIES,
  SIDE_MARGIN_MM,
} from "../constants.mjs";
import { buildEspGroups } from "./placement/buildEspGroups.mjs";
import { computeZoneSizes } from "./placement/zoneSizes.mjs";
import { placeUpper } from "./placement/placeUpper.mjs";
import { placeElectronics } from "./placement/placeElectronics.mjs";
import { assignCircuitPorts, placeMains } from "./placement/placeMains.mjs";

export function placeComponents(panelNumber, wiring, remapped, circuits, cfg) {
  const cat = HARDWARE;
  const prefix = cfg.prefix;

  const { membership, esps, pwms, lights, blinds, groups } = buildEspGroups(
    wiring,
    remapped,
    circuits,
    cfg,
  );

  const zones = computeZoneSizes(panelNumber, cfg, groups, cat);

  const ox = SIDE_MARGIN_MM;
  const oy = END_MARGIN_MM;
  const ports = {};

  const upper = placeUpper({
    cfg,
    prefix,
    cat,
    ptfix: zones.ptfix,
    unifi: zones.unifi,
    ndr: zones.ndr,
    hdr: zones.hdr,
    oy,
    ox,
    railWidthMm: zones.railWidthMm,
    singleUpperW: zones.singleUpperW,
    upperGap: zones.upperGap,
    ptfixRowW: zones.ptfixRowW,
    psuRowW: zones.psuRowW,
    psuGap: zones.psuGap,
    ptfixGap: zones.ptfixGap,
    duct: zones.duct,
    ports,
    lights,
    membership,
    lightPortIdxStart: 0,
  });

  const elec = placeElectronics({
    cat,
    esps,
    elecRows: zones.elecRows,
    oy,
    ox,
    railWidthMm: zones.railWidthMm,
    upperH: zones.upperH,
    duct: zones.duct,
    carrier: zones.carrier,
    d4184Mm: zones.d4184Mm,
    d4184GapX: zones.d4184GapX,
    d4184GapY: zones.d4184GapY,
    pinCalloutLeftMm: zones.pinCalloutLeftMm,
    pinCalloutRightMm: zones.pinCalloutRightMm,
    espPwmGutterMm: zones.espPwmGutterMm,
    bankSize: zones.bankSize,
    ports,
    lights,
    membership,
  });

  const mains = placeMains({
    panelNumber,
    prefix,
    cat,
    cfg,
    circuits,
    blinds,
    oy,
    ox,
    railWidthMm: zones.railWidthMm,
    upperH: zones.upperH,
    duct: zones.duct,
    elecH: zones.elecH,
    barrierH: zones.barrierH,
    socketMm: zones.socketMm,
    m457vMm: zones.m457vMm,
    wagoCarrier: zones.wagoCarrier,
    m457vCount: zones.m457vCount,
    m457vGap: zones.m457vGap,
    gapSocketToRelays: zones.gapSocketToRelays,
    deferWagoAfterM457v: zones.deferWagoAfterM457v,
    m457vOnPrimary: zones.m457vOnPrimary,
    needsM457vSecondaryRail: zones.needsM457vSecondaryRail,
    ports,
  });

  assignCircuitPorts(circuits);

  const deepest = Math.max(
    zones.ndr.d,
    zones.socketMm.d,
    zones.m457vCount ? zones.m457vMm.d : 0,
  );
  const depthCheck = {
    enclosureDepthMm: zones.depthMm,
    mountingPlateMm: 2,
    dinRailMm: 7.5,
    deepestComponentMm: deepest,
    deepestComponentLabel: cat[cfg.psuKey].model,
    frontDoorClearanceMm: 30,
    requiredMm: 2 + 7.5 + deepest + 30,
    ok: zones.depthMm >= 2 + 7.5 + deepest + 30,
    seriesNote: PANEL_ENCLOSURE_SERIES[panelNumber],
  };

  const upperZoneY = oy;
  const elecZoneY = oy + zones.upperH + zones.duct;
  const barrierY = elecZoneY + zones.elecH + zones.duct;

  return {
    enclosure: {
      widthMm: zones.widthMm,
      heightMm: zones.heightMm,
      depthMm: zones.depthMm,
      interiorWidthMm: zones.railWidthMm,
      interiorHeightMm: zones.interiorHeightMm,
      depthCheck,
    },
    railModules: zones.railModules,
    railWidthMm: zones.railWidthMm,
    usedRailMm: Math.max(
      zones.upperContentW,
      zones.maxElecW,
      Math.min(mains.mainsUsed, zones.railWidthMm),
    ),
    zones: {
      upper: {
        y: upperZoneY,
        heightMm: zones.upperH,
        label: "TOP | PTFIX +24V/-24V + Flex Mini + Mean Well PSUs",
      },
      electronics: {
        y: elecZoneY,
        heightMm: zones.elecH,
        label: `Electronics | ${esps.length}x ESP32-P4 + left/right D4184 banks`,
      },
      barrier: {
        y: barrierY,
        heightMm: zones.barrierH,
        label: "SELV / mains insulation barrier",
      },
      mains: {
        y: barrierY + zones.barrierH,
        heightMm: zones.mainsH,
        label: blinds.length
          ? zones.needsM457vSecondaryRail
            ? "BOTTOM | Mains 230 V + M457V blind relays (2 DIN rails) + service socket"
            : "BOTTOM | Mains 230 V + M457V blind relays + service socket"
          : "BOTTOM | Mains 230 V + service socket",
      },
    },
    ductMm: zones.duct,
    pinCalloutMm: zones.pinCalloutLeftMm,
    pinCalloutRightMm: zones.pinCalloutRightMm,
    espPwmGutterMm: zones.espPwmGutterMm,
    pwmCalloutGapMm: zones.d4184GapX,
    ptfixRed: upper.ptfixRed,
    ptfixBlk: upper.ptfixBlk,
    ptfixReds: upper.ptfixReds,
    ptfixBlks: upper.ptfixBlks,
    unifi: upper.unifiPos,
    unifis: upper.unifis,
    ndr: upper.ndrPos,
    ndrs: upper.ndrs,
    hdr: upper.hdrPos,
    esps: elec.placedEsps,
    pwms: elec.placedPwms,
    tbs: [],
    lights,
    blinds,
    fieldRails: [],
    rcbo: mains.rcbo,
    rcbos: mains.rcbos,
    inlet: mains.inlet,
    socket: mains.socket,
    wago221: mains.wago221,
    relays: mains.relays,
    groups,
    elecRows: zones.elecRows,
    elecRowMeta: elec.elecRowMeta,
    ports,
    topRows: cfg.topRows,
    psuKey: cfg.psuKey,
    psuPlan: cfg.psuPlan,
    supplies: cfg.supplies,
    membership,
  };
}