/**
 * Serialize Panel 3 hardware layout to a YAML-friendly plain object.
 * @param {ReturnType<import('./panel3Layout.mjs').buildPanel3HardwareLayout>} layout
 */
export function hardwareLayoutToYamlObject(layout) {
  const p = layout.placement;
  return {
    panel: layout.panel,
    provisional: true,
    hardwareMode: true,
    banner: layout.banner,
    wiringSource: layout.wiringSource,
    meta: layout.meta,
    sizingWatts24V: layout.sizingWatts24V,
    enclosureMm: {
      width: p.enclosure.widthMm,
      height: p.enclosure.heightMm,
      depth: p.enclosure.depthMm,
      interiorWidth: p.enclosure.interiorWidthMm,
      interiorHeight: p.enclosure.interiorHeightMm,
    },
    depthCheck: p.enclosure.depthCheck,
    // Omit unused catalogue rows (no WAGO placement on Panel 3).
    catalogue: Object.fromEntries(
      Object.entries(layout.catalogue)
        .filter(([k]) => k !== "wago_2002")
        .map(([k, v]) => [
          k,
          {
            model: v.model,
            mm: v.mm || v.boardMm,
            sources: v.sources,
            note: v.note || null,
          },
        ]),
    ),
    gpioRemap: {
      changeCount: layout.remapped.changes.length,
      changes: layout.remapped.changes,
      overflowNotes: layout.remapped.overflowNotes,
      conflicts: layout.remapped.conflicts,
    },
    esps: p.esps.map((e) => ({
      id: e.id,
      ethPort: e.ethPort,
      gpioCount: e.gpioCount,
      xMm: e.x,
      yMm: e.y,
      carrierMm: { w: e.w, h: e.h, d: e.carrier.mm.d },
      boardMm: e.board.boardMm,
    })),
    pwmAmps: p.pwms.map((a) => ({
      id: a.id,
      model: "D4184 / AOD4184",
      channelsUsed: a.channelsUsed ?? 1,
      totalAmps: a.totalAmps,
      color: a.color || a.channels?.[0]?.color || null,
      roomName: a.roomName || a.channels?.[0]?.roomName || null,
      deviceId: a.deviceId || a.channels?.[0]?.deviceId || null,
      gpio: a.gpio || a.channels?.[0]?.gpio || null,
      drivenByEsp: a.drivenByEsp || null,
      xMm: a.x,
      yMm: a.y,
      holderMm: { w: a.w, h: a.h },
      channels: (a.channels || []).map((c) => ({
        ch: c.pwmChannel,
        color: c.color,
        deviceId: c.deviceId,
        roomName: c.roomName,
        amps: c.amps,
        esp32: c.esp32,
        gpio: c.gpio,
        headerPin: c.headerPin,
        tbId: c.tbId,
        label: c.label,
        trace: c.trace,
      })),
    })),
    blindRelayModules: (p.relays || []).map((m) => ({
      id: m.id,
      model: m.model || "Hadex M457V",
      pendingBenchTest: m.pendingBenchTest || "3.3 V GPIO drive",
      blinds: m.blinds || [],
      channels: m.channels || {},
      rail: m.rail || "primary",
      xMm: m.x,
      yMm: m.y,
      mm: { w: m.w, h: m.h, d: m.d },
    })),
    terminations: {
      noWago: true,
      ptfixPlus24V: true,
      ptfixMinus24V: true,
      lightPlus24OnPtfix: true,
      warmCoolDirectToD4184: true,
      blindsDirectToM457v: true,
      fieldUtpDirectToEsp: true,
      rackEthToFlexMiniPort1: true,
      mainsBottomOnly: true,
    },
    ptfix: {
      plus: p.ptfixRed
        ? {
            id: p.ptfixRed.id,
            model: p.ptfixRed.model,
            mm: { w: p.ptfixRed.w, h: p.ptfixRed.h, d: p.ptfixRed.d },
            xMm: p.ptfixRed.x,
            yMm: p.ptfixRed.y,
          }
        : null,
      minus: p.ptfixBlk
        ? {
            id: p.ptfixBlk.id,
            model: p.ptfixBlk.model,
            mm: { w: p.ptfixBlk.w, h: p.ptfixBlk.h, d: p.ptfixBlk.d },
            xMm: p.ptfixBlk.x,
            yMm: p.ptfixBlk.y,
          }
        : null,
    },
    circuits: layout.circuits.map((c) => ({
      id: c.id,
      kind: c.kind,
      label: c.label,
      trace: c.trace,
      deviceId: c.deviceId || null,
      wireClass: c.wireClass,
      ports: c.ports || null,
    })),
    summary: layout.summary,
    checks: layout.checks,
  };
}
