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
    catalogue: Object.fromEntries(
      Object.entries(layout.catalogue).map(([k, v]) => [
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
    terminations: {
      lightWagoTop: true,
      fieldUtpDirectToEsp: true,
      rackEthToFlexMiniPort1: true,
      mainsBottomOnly: true,
    },
    wagoTerminals: p.tbs.map((t) => ({
      tbId: t.id,
      cableNumber: t.cableNumber,
      xMm: t.x,
      yMm: t.y,
      widthMm: t.w,
      slices: (t.slices || []).map((s) => ({
        index: s.index,
        label: s.label,
        role: s.role,
        fullLabel: s.fullLabel,
        busJumper: s.busJumper,
        circuitId: s.circuitId,
      })),
    })),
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
