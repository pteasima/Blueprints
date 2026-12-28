/**
 * Verified DIN-rail / panel hardware catalogue for real-scale schematics.
 * Every dimension and pin layout cites a public datasheet / wiki URL.
 * See docs/design/panels.md § Hardware bill of materials.
 */

/** @typedef {{ w: number, h: number, d: number }} Mm3 */

/**
 * @type {const}
 */
export const HARDWARE = {
  esp32_p4_eth: {
    id: "waveshare-esp32-p4-eth",
    model: "Waveshare ESP32-P4-ETH",
    label: "ESP32-P4-ETH",
    /**
     * Board outline (mm) — Waveshare wiki / user manual mechanical drawing.
     * Pico-compatible 2×20 header; long axis is the pin-row direction.
     * Drawn on the panel with the long axis vertical (21 × 78 face).
     */
    boardMm: /** @type {Mm3} */ ({ w: 21, h: 78, d: 12 }),
    /** Datasheet length × width before orientation (for docs / legend). */
    datasheetMm: { length: 78, width: 21 },
    /** Programmable GPIOs on the 2×20 Pico-compatible header (27 total). */
    headerGpios: [
      54, 19, 18, 17, 16, 15, 14, 6, 5, 4, 3, 2, 8, 7, 24, 25, 48, 47, 46, 33, 32,
      27, 26, 23, 22, 21, 20,
    ],
    /**
     * Physical pin map for the 2×20 header (Pico footprint).
     * Left column = pins 1–20, right column = pins 21–40 (board top → bottom
     * with USB-C / RJ45 toward the “top” of the drawing).
     * Source: https://chiptron.eu/pinouts/waveshare-esp32-p4-eth-pinout/
     * and https://www.waveshare.com/wiki/ESP32-P4-ETH
     */
    headerPins: {
      left: [
        { pin: 1, name: "GPIO54", gpio: 54 },
        { pin: 2, name: "GPIO19", gpio: 19 },
        { pin: 3, name: "GND", gpio: null },
        { pin: 4, name: "GPIO18", gpio: 18 },
        { pin: 5, name: "GPIO17", gpio: 17 },
        { pin: 6, name: "GPIO16", gpio: 16 },
        { pin: 7, name: "GPIO15", gpio: 15 },
        { pin: 8, name: "GND", gpio: null },
        { pin: 9, name: "GPIO14", gpio: 14 },
        { pin: 10, name: "GPIO6", gpio: 6 },
        { pin: 11, name: "GPIO5", gpio: 5 },
        { pin: 12, name: "GPIO4", gpio: 4 },
        { pin: 13, name: "GND", gpio: null },
        { pin: 14, name: "GPIO3", gpio: 3 },
        { pin: 15, name: "GPIO2", gpio: 2 },
        { pin: 16, name: "GPIO8/SCL", gpio: 8, note: "I2C SCL · shared codec pull-up" },
        { pin: 17, name: "GPIO7/SDA", gpio: 7, note: "I2C SDA · shared codec pull-up" },
        { pin: 18, name: "GND", gpio: null },
        { pin: 19, name: "GPIO24", gpio: 24, note: "USB Serial/JTAG D−" },
        { pin: 20, name: "GPIO25", gpio: 25, note: "USB Serial/JTAG D+" },
      ],
      right: [
        { pin: 21, name: "GPIO48", gpio: 48 },
        { pin: 22, name: "GPIO47", gpio: 47 },
        { pin: 23, name: "GND", gpio: null },
        { pin: 24, name: "GPIO46", gpio: 46 },
        { pin: 25, name: "GPIO33", gpio: 33 },
        { pin: 26, name: "GPIO32", gpio: 32 },
        { pin: 27, name: "GPIO27", gpio: 27 },
        { pin: 28, name: "GND", gpio: null },
        { pin: 29, name: "GPIO26", gpio: 26 },
        { pin: 30, name: "RUN", gpio: null, note: "CHIP_PU reset" },
        { pin: 31, name: "GPIO23", gpio: 23 },
        { pin: 32, name: "GPIO22", gpio: 22 },
        { pin: 33, name: "GND", gpio: null },
        { pin: 34, name: "GPIO21", gpio: 21 },
        { pin: 35, name: "GPIO20", gpio: 20 },
        { pin: 36, name: "3V3", gpio: null },
        { pin: 37, name: "3V3_EN", gpio: null },
        { pin: 38, name: "GND", gpio: null },
        { pin: 39, name: "VSYS", gpio: null, note: "5 V system" },
        { pin: 40, name: "VBUS", gpio: null, note: "5 V from USB-C" },
      ],
    },
    /** Onboard audio codec occupies these GPIOs — not on the header. */
    onboardReserved: [9, 10, 11, 12, 13, 53],
    sources: [
      "https://www.waveshare.com/wiki/ESP32-P4-ETH",
      "https://docs.waveshare.com/ESP32-P4-ETH",
      "https://chiptron.eu/pinouts/waveshare-esp32-p4-eth-pinout/",
      "https://www.cnx-software.com/2025/08/20/waveshare-esp32-p4-eth-development-board-supports-ethernet-and-poe/",
    ],
  },

  /**
   * Compact DIN-rail screw-terminal carrier sized for a vertically-mounted
   * Waveshare ESP32-P4-ETH (21 × 78 mm face). Screw terminals along both
   * long sides. Provisional until a P4-specific commercial carrier is bought.
   */
  esp32_p4_din_carrier: {
    id: "esp32-p4-din-carrier-compact",
    model: "Compact DIN screw-terminal carrier (ESP32-P4)",
    label: "DIN P4 screw-terminal carrier",
    /** W × H × D mm — narrow × tall so the 21×78 board reads as a rectangle. */
    mm: /** @type {Mm3} */ ({ w: 42, h: 92, d: 18 }),
    terminalPitchMm: 4.0,
    note:
      "Provisional compact DIN carrier: ~42 × 92 mm envelope with screw terminals on left/right long sides. Seats Waveshare ESP32-P4-ETH (78 × 21 mm datasheet) with long axis vertical. UTP field conductors land directly on these screws.",
    sources: [
      "https://www.waveshare.com/wiki/ESP32-P4-ETH",
      "https://czh-labs.com/products/din-rail-mount-screw-terminal-block-breakout-module-for-raspberry-pi-pico",
    ],
  },

  xdr_960e_24: {
    id: "meanwell-xdr-960e-24",
    model: "Mean Well XDR-960E-24",
    label: "24 V / 40 A / 960 W",
    /** W × H × D mm from Mean Well XDR-960E family (96 × 125.2 × 132). */
    mm: /** @type {Mm3} */ ({ w: 96, h: 125.2, d: 132 }),
    modules: 5.33,
    watts: 960,
    amps: 40,
    terminals: {
      bottom: ["FG", "AC/N", "AC/L"],
      top: ["-V", "-V", "+V", "+V"],
    },
    features: ["V ADJ", "DC OK LED"],
    note: "Independent 24 V supply (no parallel operation). One PTFIX RD/BK pair per PSU.",
    sources: [
      "https://www.meanwell.com/Upload/PDF/XDR-960E/XDR-960E-SPEC.pdf",
      "https://www.meanwell.com/productPdf.aspx?i=7262",
    ],
  },

  ndr_480_24: {
    id: "meanwell-ndr-480-24",
    model: "Mean Well NDR-480-24",
    label: "24 V / 20 A / 480 W",
    /** W × H × D mm from Mean Well NDR-480-SPEC (85.5 × 125.2 × 128.5). */
    mm: /** @type {Mm3} */ ({ w: 85.5, h: 125.2, d: 128.5 }),
    modules: 4.75,
    watts: 480,
    amps: 20,
    terminals: {
      bottom: ["FG", "AC/N", "AC/L"],
      top: ["-V", "-V", "+V", "+V"],
    },
    features: ["V ADJ", "DC OK LED"],
    note: "Independent 24 V supply (no parallel operation). One PTFIX RD/BK pair per PSU.",
    sources: ["https://www.meanwell.com/Upload/PDF/NDR-480/NDR-480-SPEC.PDF"],
  },

  ndr_240_24: {
    id: "meanwell-ndr-240-24",
    model: "Mean Well NDR-240-24",
    label: "24 V / 10 A / 240 W",
    /** W × H × D mm from Mean Well NDR-240-SPEC. */
    mm: /** @type {Mm3} */ ({ w: 63, h: 125.2, d: 113.5 }),
    modules: 3.5,
    watts: 240,
    amps: 10,
    /**
     * Front-view terminal order from Mean Well NDR-240-SPEC (left → right).
     * TB1 (bottom / AC): FG (PE), AC/N, AC/L
     * TB2 (top / DC): −V, −V, +V, +V
     */
    terminals: {
      bottom: ["FG", "AC/N", "AC/L"],
      top: ["-V", "-V", "+V", "+V"],
    },
    features: ["V ADJ", "DC OK LED"],
    sources: ["https://www.meanwell.com/Upload/PDF/NDR-240/NDR-240-SPEC.pdf"],
  },

  hdr_30_5: {
    id: "meanwell-hdr-30-5",
    model: "Mean Well HDR-30-5",
    label: "5 V / 3 A / 15 W",
    /** W × H × D mm from Mean Well HDR-30-SPEC. */
    mm: /** @type {Mm3} */ ({ w: 35, h: 90, d: 54.5 }),
    modules: 2,
    terminals: {
      /** Front view pin assignment from datasheet. */
      pins: [
        { no: 1, name: "AC/L" },
        { no: 2, name: "AC/N" },
        { no: 3, name: "+V" },
        { no: 4, name: "-V" },
      ],
    },
    features: ["V Adj"],
    sources: ["https://www.meanwell.com/Upload/PDF/HDR-30/HDR-30-SPEC.PDF"],
  },

  /**
   * Individual 1-channel MOSFET PWM trigger/switch (D4184 / AOD4184).
   * Two modules per CCT light (Warm + Cool). PCB 34 x 17 mm in a compact
   * DIN-rail PCB holder.
   */
  d4184: {
    id: "d4184-aod4184",
    model: "D4184 / AOD4184",
    label: "1-ch MOSFET PWM amp",
    /** Bare PCB mm (ProtoSupplies / XY-MOS listings). */
    pcbMm: /** @type {Mm3} */ ({ w: 34, h: 17, d: 12 }),
    /** Compact DIN-rail PCB holder envelope (drawn W x H on the panel face). */
    mm: /** @type {Mm3} */ ({ w: 24, h: 48, d: 30 }),
    modules: 1.25,
    channels: 1,
    maxAmps: 15,
    voltage: "5-36 V DC (Panel 3 uses 24 V)",
    /**
     * Five terminals used on Panel 3. Light +24 V cores do NOT pass through
     * the module — they land on the red PTFIX bus. OUT- switches Warm-/Cool-.
     */
    terminals: {
      control: ["PWM/TRIG", "GND"],
      supply: ["24V+/DC+", "24V-/DC-"],
      output: ["OUT-/LOAD-"],
    },
    note:
      "Dual AOD4184A N-MOSFET low-side switch, 15 A continuous. ESP 3.3 V PWM -> TRIG; module 24 V from PTFIX/NDR on DC+/DC-; OUT- takes the light Warm or Cool CYKY return directly. Light +24 V cores land only on the red PTFIX bus.",
    sources: [
      "https://protosupplies.com/product/high-power-dual-mosfet-switch-module/",
      "https://mokxi.com/docs/parts/d4184module",
      "https://www.schematik.io/parts/xy-mos-d4184-dual-mosfet-trigger-switch-module",
    ],
  },

  /**
   * Phoenix Contact PTFIX distribution blocks (NS 35A, horizontal).
   * Panel 3 snaps 6/18 + 6x2.5 together per polarity = 24 push-in ports.
   */
  ptfix_6_18: {
    id: "phoenix-ptfix-6-18x2.5-ns35a",
    model: "PTFIX 6/18X2,5-NS35A",
    label: "PTFIX 6/18",
    /** Width x height x depth mm — Phoenix Contact product page. */
    mm: /** @type {Mm3} */ ({ w: 56.5, h: 45.7, d: 30.9 }),
    feedInMm2: 6,
    outlets: 18,
    outletMm2: 2.5,
    sources: [
      "https://www.phoenixcontact.com/en-pc/products/distribution-block-ptfix-6-18x25-ns35a-rd-3273246",
    ],
  },
  ptfix_6x2_5: {
    id: "phoenix-ptfix-6x2.5-ns35a",
    model: "PTFIX 6X2,5-NS35A",
    label: "PTFIX 6x2.5",
    /** Width x height x depth mm — Phoenix Contact PTFIX family. */
    mm: /** @type {Mm3} */ ({ w: 16, h: 45.7, d: 30.9 }),
    outlets: 6,
    outletMm2: 2.5,
    sources: [
      "https://www.phoenixcontact.com/en-pc/products/distribution-block-ptfix-6-18x25-ns35a-rd-3273246",
    ],
  },
  /** Combined red (+24 V) or black (-24 V) PTFIX pair: 24 ports. */
  ptfix_pair: {
    id: "phoenix-ptfix-pair-24",
    model: "PTFIX 6/18 + PTFIX 6X2,5 (snapped)",
    label: "PTFIX 24-port bus",
    mm: /** @type {Mm3} */ ({ w: 72.5, h: 45.7, d: 30.9 }),
    ports: 24,
    note: "PTFIX 6/18X2,5-NS35A (56.5 x 45.7) snapped to PTFIX 6X2,5-NS35A (16 x 45.7) = 72.5 x 45.7 mm, 24x 2.5 mm2 push-in + 1x 6 mm2 feed-in.",
    sources: [
      "https://www.phoenixcontact.com/en-pc/products/distribution-block-ptfix-6-18x25-ns35a-rd-3273246",
    ],
  },

  usw_flex_mini: {
    id: "unifi-usw-flex-mini",
    model: "UniFi Flex Mini (USW-Flex-Mini)",
    label: "UniFi Flex Mini",
    /** Ubiquiti datasheet: 107.2 × 70.2 × 21.2 mm. Drawn W×H on panel face. */
    mm: /** @type {Mm3} */ ({ w: 107.2, h: 70.2, d: 21.2 }),
    ports: 5,
    /**
     * Port 1 is PoE-*powered* (802.3af input) — no PoE output on any port.
     * Panel 3: P1 = Cat6A uplink from RS-1; P2–P4 → ESPs; P5 spare.
     */
    poeInPort: 1,
    poeOutput: false,
    note: "5-port GbE. PoE-powered on Port 1 only; no PoE out. Not a DIN device — upper shelf / DIN shelf plate. Rack UTP enters from the top into Port 1. Panel 3: P2–P4 → ESPs.",
    sources: [
      "https://dl.ui.com/ds/usw-flex-mini.pdf",
      "https://techspecs.ui.com/unifi/switching/usw-flex-mini",
    ],
  },

  abb_ds201_b16_a30: {
    id: "abb-ds201-c16-a30",
    model: "ABB DS201 C16 A30",
    label: "RCBO 1P+N C16 30 mA",
    /** H × D × W mm from ABB datasheet → drawn W×H = 35 × 85. */
    mm: /** @type {Mm3} */ ({ w: 35, h: 85, d: 69 }),
    modules: 2,
    note: "C16 trip curve per confirmed PSU plan (max 2x XDR-960E-24 per RCBO).",
    sources: [
      "https://library.e.abb.com/public/ee672d02f9644080bc5a5aa802532118/9AKK107492A1718_Tech%20Datasheet_DS201_rev2.pdf",
    ],
  },

  wago_2002: {
    id: "wago-2002-1201",
    model: "WAGO 2002-1201",
    label: "WAGO 2002 push-in 2.5 mm²",
    /** Width × height × depth mm. Catalogue only — never placed on any panel. */
    mm: /** @type {Mm3} */ ({ w: 5.2, h: 48.5, d: 39.5 }),
    pitchMm: 5.2,
    sources: [
      "https://www.wago.com/global/rail-mount-terminal-blocks/2-conductor-through-terminal-block/p/2002-1201",
      "https://wago.priintcloud.com/datasheets/2002-1201/en",
    ],
  },

  /**
   * WAGO 221-415 5-conductor lever splice. Multi-PSU panels (1 & 2) park
   * several of these in a DIN carrier so one dead Mean Well can be isolated
   * without dropping the rest. This is AC distribution, not a WAGO 2002 field TB.
   */
  wago_221_415: {
    id: "wago-221-415",
    model: "WAGO 221-415",
    label: "WAGO 221 lever 5-cond",
    mm: /** @type {Mm3} */ ({ w: 18.8, h: 8.4, d: 14.5 }),
    sources: [
      "https://www.wago.com/global/installation-terminal-blocks-and-connectors/compact-splicing-connector/p/221-415",
    ],
  },
  wago_221_din_carrier: {
    id: "wago-221-din-carrier",
    model: "DIN carrier for WAGO 221-415",
    label: "WAGO 221 DIN carrier",
    /** Provisional DIN holder envelope holding L / N / PE lever blocks. */
    mm: /** @type {Mm3} */ ({ w: 54, h: 48, d: 36 }),
    note: "Provisional DIN carrier for WAGO 221-415 lever blocks. RCBO load-side L/N/PE fan out here so each Mean Well PSU can be unplugged independently.",
    sources: [
      "https://www.wago.com/global/installation-terminal-blocks-and-connectors/compact-splicing-connector/p/221-415",
    ],
  },

  eaton_z_sd230_bs: {
    id: "eaton-z-sd230-bs",
    model: "Eaton Z-SD230-BS (266876)",
    label: "230 V service socket",
    /**
     * Front face drawn W × H. User / Czech Type E callout: 44 × 75 × 65 mm.
     * Eaton SKU lists 44 × 65 × 75 (H/D swapped on some sheets); 2.5 modules.
     */
    mm: /** @type {Mm3} */ ({ w: 44, h: 75, d: 65 }),
    modules: 2.5,
    note: "DIN-rail 230 V / 16 A service socket, Czech Type E earth pin + shutters, IP20. Fed from the panel RCBO on the bottom 230 V rail.",
    sources: [
      "https://www.eaton.com/us/en-us/skuPage.266876.html",
      "https://www.eaton.com/content/dam/eaton/products/electrical-circuit-protection/circuit-breakers/eaton-xpole-accessories-catalog-en-be-lr.pdf",
    ],
  },

  /**
   * Hadex M457V — 8-channel SPDT DIN-rail relay module for exterior blinds.
   * Owner-approved 2026-12-28: only blind relay SKU. ESP32-P4 3.3 V GPIOs drive
   * IN directly when S/S is tied to GND (active-HIGH, logic 1 = 3–24 V).
   * Pending bench test at 3.3 V (manufacturer states 3 V; ~1.2 mA estimated).
   */
  hadex_m457v: {
    id: "hadex-m457v",
    model: "Hadex M457V",
    label: "M457V 8-ch SPDT relay",
    /** W × H × D mm from Hadex product page (DIN-rail module). */
    mm: /** @type {Mm3} */ ({ w: 147, h: 85, d: 43 }),
    channels: 8,
    supply: "24 V DC",
    contacts: "8× SPDT Hongfa HF3FF 10 A / 250 V AC",
    inputs: "Optically isolated; active-HIGH with S/S tied to GND (−24 V / PTFIX BK)",
    pendingBenchTest: "3.3 V GPIO drive (manufacturer states 3 V; ~1.2 mA est.)",
    note:
      "8-channel SPDT DIN relay. Blind interlock: MOVE NO -> DIR COM; DIR NC = Down, DIR NO = Up. Two adjacent channels per motor (MOVE + DIR) on the same module and same ESP32. 24 V supply shares GND with ESP. Pending bench test at 3.3 V.",
    sources: [
      "https://hadex.cz/m457v-modul-rele-8x-high-low-spoust-napaj-24v-kontakt-230v10a-na-din/",
    ],
  },

  cable_duct: {
    id: "slotted-duct-25",
    model: "Slotted wiring duct 25×40",
    label: "Cable duct",
    mm: /** @type {Mm3} */ ({ w: 25, h: 40, d: 40 }),
    sources: ["IEC / DIN rail panel practice — 25 mm slotted duct between rails"],
  },
};

/**
 * Wire colour legend (CSS hex) for the real-hardware schematic.
 * @type {Record<string, { color: string, label: string }>}
 */
export const WIRE_COLORS = {
  L: { color: "#8B4513", label: "230 V L (brown)" },
  N: { color: "#1E5AA8", label: "230 V N (blue)" },
  PE: { color: "#2E7D32", label: "PE (green/yellow)" },
  V24: { color: "#C62828", label: "+24 V (red)" },
  G24: { color: "#212121", label: "0 V / GND 24 V (black)" },
  V5: { color: "#EF6C00", label: "+5 V (orange)" },
  G5: { color: "#424242", label: "GND 5 V (dark gray)" },
  PWM_W: { color: "#F9A825", label: "Warm PWM (amber) | 4-core CCT" },
  PWM_C: { color: "#00ACC1", label: "Cool PWM (cyan) | 4-core CCT" },
  PWM_WHITE: { color: "#9CCC65", label: "White PWM (green) | 2-core DimmableLight" },
  OUT_W: { color: "#FF8F00", label: "Dimmed W- (deep amber)" },
  OUT_C: { color: "#1565C0", label: "Dimmed C- (deep blue)" },
  OUT_WHITE: { color: "#558B2F", label: "Dimmed L- / White- (2-core)" },
  SW: { color: "#43A047", label: "Wall switch (green)" },
  CONTACT: { color: "#8E24AA", label: "Door/window contact (purple)" },
  MMWAVE: { color: "#00897B", label: "mmWave UART (teal)" },
  ETH: { color: "#455A64", label: "Ethernet patch (slate)" },
  UTP: { color: "#6A1B9A", label: "Field UTP to ceiling (violet)" },
  BLIND_UP: { color: "#16a085", label: "Blind MOVE / Up drive (teal)" },
  BLIND_DN: { color: "#2ecc71", label: "Blind DIR / Down select (green)" },
};

/**
 * GPIOs that MUST stay inputs only on ESP32-P4-ETH (never D4184 PWM / blind OUT):
 * GPIO7/8 = onboard I2C pull-ups to 3.3 V; GPIO24/25 = default USB-JTAG.
 * Also never: GPIO45 (not on header), GPIO9–13 / GPIO53 (onboard audio).
 */
export const INPUT_ONLY_GPIOS = [7, 8, 24, 25];

/**
 * Glitch-free header GPIOs safe for D4184 PWM outputs (lighting).
 * (GPIO45 is not on the Waveshare 2×20 header — omitted.)
 */
export const PWM_SAFE_GPIOS = [
  2, 3, 4, 5, 6, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 26, 27, 32, 33, 46, 47,
  48, 54,
];

/**
 * Blind relay drive GPIOs: PWM-safe minus GPIO2 (reserved — never blind OUT).
 */
export const BLIND_SAFE_GPIOS = PWM_SAFE_GPIOS.filter((g) => g !== 2);

/** Preferred field GPIOs: PWM-safe first, then input-only (inputs / contacts). */
export const PREFERRED_FIELD_GPIOS = [...PWM_SAFE_GPIOS, ...INPUT_ONLY_GPIOS];

/** Header column for a GPIO (`left` = pins 1–20, `right` = pins 21–40). */
export function gpioHeaderSide(gpio) {
  for (const p of HARDWARE.esp32_p4_eth.headerPins.left) {
    if (p.gpio === gpio) return "left";
  }
  for (const p of HARDWARE.esp32_p4_eth.headerPins.right) {
    if (p.gpio === gpio) return "right";
  }
  return null;
}
