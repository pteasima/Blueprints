import {
  END_MARGIN_MM,
  INSULATION_BARRIER_MM,
  MODULE_MM,
  PANEL_ENCLOSURE_DEPTH_MM,
  PANEL_ENCLOSURE_OUTER_WIDTH_MM,
  SIDE_MARGIN_MM,
} from "../../constants.mjs";
import { M457V_COUNT_BY_PANEL } from "../config.mjs";
import { bankSize, groupHeight, groupWidth } from "./banks.mjs";

export function computeZoneSizes(panelNumber, cfg, groups, cat) {
  const duct = 16;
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
    widthMm: groupWidth(
      g,
      d4184Mm,
      d4184GapX,
      d4184GapY,
      espPwmGutterMm,
      pinCalloutLeftMm,
      pinCalloutRightMm,
      carrier,
    ),
    heightMm: groupHeight(g, d4184Mm, d4184GapX, d4184GapY, carrier),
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

  return {
    duct,
    carrier,
    d4184Mm,
    ptfix,
    unifi,
    ndr,
    hdr,
    socketMm,
    m457vMm,
    wagoCarrier,
    m457vCount,
    pinCalloutLeftMm,
    pinCalloutRightMm,
    espPwmGutterMm,
    d4184GapX,
    d4184GapY,
    widthMm,
    railWidthMm,
    railModules,
    ptfixGap,
    ptfixRowW,
    psuGap,
    psuRowW,
    singleUpperW,
    upperGap,
    upperH,
    elecRows,
    elecH,
    maxElecW,
    upperContentW,
    m457vGap,
    gapSocketToRelays,
    deferWagoAfterM457v,
    m457vOnPrimary,
    needsM457vSecondaryRail,
    mainsH,
    barrierH,
    interiorHeightMm,
    heightMm,
    depthMm,
    bankSize: (count) => bankSize(count, d4184Mm, d4184GapX, d4184GapY),
  };
}