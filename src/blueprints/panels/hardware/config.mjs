/** Owner-approved M457V counts per panel (2026-12-28). */
export const M457V_COUNT_BY_PANEL = { 1: 1, 2: 2, 3: 0, 4: 1 };

/** Fallback per-panel hardware sizing when wiring.psuPlan is absent. */
export const PANEL_HW = {
  1: {
    prefix: "P1",
    espCount: 7,
    psuKey: "xdr_960e_24",
    psuCount: 3,
    flexCount: 2,
    ptfixPairs: 3,
    rcboCount: 2,
    topRows: 2,
  },
  2: {
    prefix: "P2",
    espCount: 6,
    psuKey: "xdr_960e_24",
    psuCount: 2,
    flexCount: 2,
    ptfixPairs: 2,
    rcboCount: 1,
    topRows: 2,
  },
  3: {
    prefix: "P3",
    espCount: 3,
    psuKey: "xdr_960e_24",
    psuCount: 1,
    flexCount: 1,
    ptfixPairs: 1,
    rcboCount: 1,
    topRows: 1,
  },
  4: {
    prefix: "P4",
    espCount: 3,
    psuKey: "ndr_480_24",
    psuCount: 1,
    flexCount: 1,
    ptfixPairs: 1,
    rcboCount: 1,
    topRows: 1,
  },
};

/** @param {string} sku */
export function psuSkuToKey(sku) {
  const s = String(sku || "").toUpperCase();
  if (s.includes("XDR-960")) return "xdr_960e_24";
  if (s.includes("NDR-480")) return "ndr_480_24";
  if (s.includes("NDR-240")) return "ndr_240_24";
  return null;
}

/**
 * Merge static PANEL_HW with Home `psuPlan` / ESP / Flex Mini counts.
 * @param {number} panelNumber
 * @param {object} wiring
 */
export function resolveHwConfig(panelNumber, wiring) {
  const base = PANEL_HW[panelNumber];
  if (!base) throw new Error(`No hardware config for panel ${panelNumber}`);
  const plan = wiring?.psuPlan || null;
  const supplies = Array.isArray(plan?.supplies) ? plan.supplies : [];
  const skuKey =
    (supplies[0] && psuSkuToKey(supplies[0].sku)) || base.psuKey;
  const espCount = Array.isArray(wiring?.esp32)
    ? Math.max(base.espCount, wiring.esp32.length)
    : base.espCount;
  const flexCount =
    Number(wiring?.flexMiniCount) > 0
      ? Number(wiring.flexMiniCount)
      : base.flexCount;
  const psuCount = supplies.length > 0 ? supplies.length : base.psuCount;
  const ptfixPairs =
    Number(plan?.ptfixPairCount) > 0
      ? Number(plan.ptfixPairCount)
      : psuCount || base.ptfixPairs;
  const rcboCount =
    Number(plan?.rcboCount) > 0 ? Number(plan.rcboCount) : base.rcboCount || 1;
  const topRows = psuCount > 1 || flexCount > 1 || ptfixPairs > 1 ? 2 : 1;
  return {
    ...base,
    espCount,
    flexCount,
    psuKey: skuKey,
    psuCount,
    ptfixPairs,
    rcboCount,
    topRows,
    supplies,
    psuPlan: plan,
    independent: plan?.independent !== false,
    parallelOperation: Boolean(plan?.parallelOperation),
    extraHeadroomRequired: Boolean(plan?.extraHeadroomRequired),
    maxPsuPerRcbo: Number(plan?.maxPsuPerRcbo) || 2,
  };
}

export function buildPsuMembership(wiring, cfg) {
  /** @type {Map<string, object>} */
  const byLight = new Map();
  const supplies = cfg.supplies || [];
  for (const s of supplies) {
    const pairIndex = Number(s.index) || 1;
    for (const id of s.lightBlueprintsIds || []) {
      byLight.set(id, {
        psuId: s.id,
        psuIndex: pairIndex,
        ptfixPairId: s.ptfixPairId || `${cfg.prefix}-PTFIX-${pairIndex}`,
        pairIndex,
        rcboIndex: Number(s.rcboIndex) || 1,
        sku: s.sku,
        sizingWatts: s.sizingWatts,
        ratedWatts: s.ratedWatts,
      });
    }
  }
  return { byLight, supplies };
}