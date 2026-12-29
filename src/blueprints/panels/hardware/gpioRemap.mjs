import {
  HARDWARE,
  INPUT_ONLY_GPIOS,
  PWM_SAFE_GPIOS,
  BLIND_SAFE_GPIOS,
  PREFERRED_FIELD_GPIOS,
  gpioHeaderSide,
} from "./catalogue.mjs";

const HEADER_SET = new Set(HARDWARE.esp32_p4_eth.headerGpios);
const INPUT_ONLY_SET = new Set(INPUT_ONLY_GPIOS);
const LEFT_PWM_GPIOS = PWM_SAFE_GPIOS.filter((g) => gpioHeaderSide(g) === "left");
const RIGHT_PWM_GPIOS = PWM_SAFE_GPIOS.filter((g) => gpioHeaderSide(g) === "right");
const LEFT_BLIND_GPIOS = BLIND_SAFE_GPIOS.filter(
  (g) => gpioHeaderSide(g) === "left",
);
const RIGHT_BLIND_GPIOS = BLIND_SAFE_GPIOS.filter(
  (g) => gpioHeaderSide(g) === "right",
);export function remapGpios(panelNumber, devices, cfg) {
  const ESP_ORDER = Array.from(
    { length: cfg.espCount },
    (_, i) => `${cfg.prefix}-ESP${i + 1}`,
  );
  /** @type {Map<string, Set<number>>} */
  const used = new Map();
  for (const id of [...ESP_ORDER, `${cfg.prefix}-ESP${cfg.espCount + 1}`]) {
    used.set(id, new Set());
  }
  const changes = [];
  const conflicts = [];
  const overflowNotes = [];
  const pwmOnInputOnly = [];
  const byKey = new Map();

  function headerPinFor(gpio) {
    for (const side of ["left", "right"]) {
      for (const p of HARDWARE.esp32_p4_eth.headerPins[side]) {
        if (p.gpio === gpio) return p.pin;
      }
    }
    return null;
  }

  function takeGpio(esp, gpio) {
    used.get(esp).add(gpio);
  }

  function nextFreeFrom(list, preferredEsp, allowAnyEsp = true) {
    const tryOrder = allowAnyEsp
      ? [preferredEsp, ...ESP_ORDER.filter((e) => e !== preferredEsp)]
      : [preferredEsp];
    for (const esp of tryOrder) {
      const set = used.get(esp);
      if (!set) continue;
      for (const gpio of list) {
        if (!HEADER_SET.has(gpio)) continue;
        if (!set.has(gpio)) return { esp, gpio };
      }
    }
    return null;
  }

  const pwmJobs = [];
  const outputJobs = [];
  const inputJobs = [];

  for (const dev of devices) {
    for (const pin of dev.pins || []) {
      const key = `${dev.blueprintsId}|${pin.role}|${pin.signal || ""}`;
      const isPwm =
        (dev.deviceType === "ColorTemperatureLight" &&
          (pin.signal === "warm" || pin.signal === "cool")) ||
        (dev.deviceType === "DimmableLight" &&
          (pin.signal === "white" || pin.role === "pwm-white"));
      const isBlind =
        dev.deviceType === "WindowCovering" &&
        (pin.signal === "blind-up" ||
          pin.signal === "blind-dn" ||
          pin.role === "blind-up" ||
          pin.role === "blind-dn");
      const job = {
        key,
        device: dev,
        pin,
        homeEsp: pin.esp32,
        homeGpio: pin.gpio,
        isPwm,
        isBlind,
      };
      if (isPwm) pwmJobs.push(job);
      else if (isBlind) outputJobs.push(job);
      else inputJobs.push(job);
    }
  }

  const lights = [
    ...new Map(pwmJobs.map((j) => [j.device.blueprintsId, j.device])).values(),
  ];
  const lightEsp = new Map();
  lights.forEach((dev, i) => {
    lightEsp.set(dev.blueprintsId, ESP_ORDER[i % ESP_ORDER.length]);
  });

  const leftQ = new Map(ESP_ORDER.map((e) => [e, [...LEFT_PWM_GPIOS]]));
  const rightQ = new Map(ESP_ORDER.map((e) => [e, [...RIGHT_PWM_GPIOS]]));

  function takeSideGpio(esp, preferSide) {
    const primary = preferSide === "left" ? leftQ : rightQ;
    const secondary = preferSide === "left" ? rightQ : leftQ;
    const set = used.get(esp);
    for (const q of [primary, secondary]) {
      const list = q.get(esp);
      while (list.length) {
        const gpio = list.shift();
        if (!set.has(gpio)) {
          return { gpio, side: gpioHeaderSide(gpio) };
        }
      }
    }
    return null;
  }

  function recordMap(job, esp, gpio, reason) {
    const homeEsp = job.homeEsp;
    const homeGpio = job.homeGpio;
    if (reason !== "kept") {
      changes.push({
        deviceId: job.device.blueprintsId,
        role: job.pin.role,
        from: { esp: homeEsp, gpio: homeGpio },
        to: { esp, gpio },
        reason,
      });
    }
    takeGpio(esp, gpio);
    byKey.set(job.key, {
      esp32: esp,
      gpio,
      headerPin: headerPinFor(gpio),
      headerSide: gpioHeaderSide(gpio),
      homeEsp,
      homeGpio,
      remapped: reason !== "kept",
    });
  }

  for (const light of lights) {
    const esp = lightEsp.get(light.blueprintsId);
    const jobs = pwmJobs.filter(
      (j) => j.device.blueprintsId === light.blueprintsId,
    );
    for (const job of jobs) {
      const preferSide =
        job.pin.signal === "cool"
          ? "right"
          : "left"; /* warm + white stay left-header */
      const slot = takeSideGpio(esp, preferSide);
      if (!slot) {
        conflicts.push(`${job.key}: no free PWM-safe GPIO on ${esp}`);
        continue;
      }
      if (INPUT_ONLY_SET.has(slot.gpio)) {
        pwmOnInputOnly.push(`${job.key}: GPIO ${slot.gpio}`);
      }
      const { gpio } = slot;
      let reason = "kept";
      if (job.homeEsp !== esp || job.homeGpio !== gpio) {
        if (!HEADER_SET.has(job.homeGpio)) {
          reason = `Home GPIO ${job.homeGpio} not on ESP32-P4-ETH 2x20 header`;
        } else if (INPUT_ONLY_SET.has(job.homeGpio)) {
          reason = `Home GPIO ${job.homeGpio} is input-only (I2C/USB-JTAG); PWM moved to GPIO ${gpio}`;
        } else if (job.homeEsp !== esp) {
          reason = `PWM balanced onto ${esp} (was ${job.homeEsp} GPIO ${job.homeGpio})`;
          overflowNotes.push(
            `${reason} for ${job.device.blueprintsId} ${job.pin.role}`,
          );
        } else {
          reason = `Home GPIO ${job.homeGpio} remapped to glitch-free GPIO ${gpio} (${preferSide} bank)`;
        }
      }
      recordMap(job, esp, gpio, reason);
    }
  }

  // Blind relay outputs: MOVE + DIR must share one ESP (never split) and
  // never use GPIO2. Lighting PWM pins are already taken; blinds use leftovers.
  const blinds = [
    ...new Map(
      outputJobs.map((j) => [j.device.blueprintsId, j.device]),
    ).values(),
  ];

  function freeBlindCount(espId) {
    const set = used.get(espId);
    if (!set) return 0;
    return BLIND_SAFE_GPIOS.filter((g) => !set.has(g)).length;
  }

  function takeBlindGpio(espId, preferSide) {
    const set = used.get(espId);
    const primary =
      preferSide === "left" ? LEFT_BLIND_GPIOS : RIGHT_BLIND_GPIOS;
    const secondary =
      preferSide === "left" ? RIGHT_BLIND_GPIOS : LEFT_BLIND_GPIOS;
    for (const list of [primary, secondary]) {
      for (const gpio of list) {
        if (!set.has(gpio)) {
          return { gpio, side: gpioHeaderSide(gpio) };
        }
      }
    }
    return null;
  }

  function pickBlindEsp(preferredEsp) {
    const order = [
      preferredEsp,
      ...ESP_ORDER.filter((e) => e !== preferredEsp),
    ];
    for (const esp of order) {
      if (freeBlindCount(esp) >= 2) return esp;
    }
    return null;
  }

  blinds.forEach((blind, bi) => {
    const preferredEsp = ESP_ORDER[bi % ESP_ORDER.length];
    const useEsp = pickBlindEsp(preferredEsp);
    const jobs = outputJobs.filter(
      (j) => j.device.blueprintsId === blind.blueprintsId,
    );
    if (!useEsp) {
      for (const job of jobs) {
        conflicts.push(
          `${job.key}: no ESP with two free blind-safe GPIOs for ${blind.blueprintsId}`,
        );
      }
      return;
    }
    // MOVE first, then DIR — both locked to useEsp.
    const ordered = [...jobs].sort((a, b) => {
      const aMove =
        a.pin.signal === "blind-up" || a.pin.role === "blind-up" ? 0 : 1;
      const bMove =
        b.pin.signal === "blind-up" || b.pin.role === "blind-up" ? 0 : 1;
      return aMove - bMove;
    });
    for (const job of ordered) {
      const isMove =
        job.pin.signal === "blind-up" || job.pin.role === "blind-up";
      const preferSide = isMove ? "left" : "right";
      const slot = takeBlindGpio(useEsp, preferSide);
      if (!slot) {
        conflicts.push(
          `${job.key}: no free blind-safe GPIO on ${useEsp} (MOVE+DIR must share ESP)`,
        );
        continue;
      }
      if (slot.gpio === 2) {
        conflicts.push(`${job.key}: GPIO2 forbidden for blind outputs`);
        continue;
      }
      if (INPUT_ONLY_SET.has(slot.gpio)) {
        pwmOnInputOnly.push(`${job.key}: GPIO ${slot.gpio}`);
      }
      const coil = isMove ? "MOVE" : "DIR";
      let reason = "kept";
      if (job.homeEsp !== useEsp || job.homeGpio !== slot.gpio) {
        reason = `Blind ${coil} on ${useEsp} GPIO ${slot.gpio} (M457V IN; same ESP as pair)`;
        overflowNotes.push(`${reason} for ${blind.blueprintsId}`);
      }
      recordMap(job, useEsp, slot.gpio, reason === "kept" ? "kept" : reason);
    }
  });

  for (const job of inputJobs) {
    const homeEsp = job.homeEsp;
    const homeGpio = job.homeGpio;
    let esp = ESP_ORDER.includes(homeEsp) ? homeEsp : ESP_ORDER[0];
    let gpio = homeGpio;
    let reason = "kept";

    const onHeader = HEADER_SET.has(homeGpio);
    const freeOnBoard = onHeader && !used.get(esp)?.has(homeGpio);
    if (!freeOnBoard) {
      const slot =
        nextFreeFrom(PREFERRED_FIELD_GPIOS, esp) ||
        nextFreeFrom(PREFERRED_FIELD_GPIOS, ESP_ORDER[0]);
      if (!slot) {
        conflicts.push(`${job.key}: no free header GPIO`);
        continue;
      }
      esp = slot.esp;
      gpio = slot.gpio;
      if (!onHeader) {
        reason = `Home GPIO ${homeGpio} not on ESP32-P4-ETH 2x20 header`;
      } else if (homeEsp !== esp) {
        reason = `Home GPIO ${homeGpio} already used on ${homeEsp}; overflow to ${esp}`;
        overflowNotes.push(
          `${reason} for ${job.device.blueprintsId} ${job.pin.role}`,
        );
      } else {
        reason = `Home GPIO ${homeGpio} already taken on ${homeEsp}`;
      }
    }
    recordMap(job, esp, gpio, reason);
  }

  return {
    byKey,
    changes,
    conflicts,
    overflowNotes,
    pwmOnInputOnly,
    usedByEsp: used,
    espOrder: ESP_ORDER,
  };
}
