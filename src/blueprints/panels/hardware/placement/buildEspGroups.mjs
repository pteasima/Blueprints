import { gpioHeaderSide } from "../catalogue.mjs";
import { buildPsuMembership } from "../config.mjs";
import { assignEth, isPwmLight } from "../circuits.mjs";

export function buildEspGroups(wiring, remapped, circuits, cfg) {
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

  return { membership, esps, pwms, lights, blinds, groups };
}