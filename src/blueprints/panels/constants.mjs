/**
 * True-scale DIN-rail panel constants (European TE / module system).
 *
 * PROVISIONAL — component widths and GPIO maps are working assumptions until
 * the panel hardware spec is final. See docs/design/panels.md.
 */

/** One DIN module (1M / 1TE) in millimetres. */
export const MODULE_MM = 18;

/** TH35 DIN-rail profile height (mm). */
export const DIN_RAIL_PROFILE_MM = 35;

/** Centre-to-centre pitch between DIN-rail rows (mm). Typical 125–150. */
export const RAIL_PITCH_MM = 140;

/** Horizontal clearance inside the enclosure on each side (mm). */
export const SIDE_MARGIN_MM = 25;

/** Vertical clearance at the top and bottom of the enclosure (mm). */
export const END_MARGIN_MM = 40;

/** Visual / physical barrier strip between mains and SELV (mm). */
export const INSULATION_BARRIER_MM = 24;

/** Depth of a typical surface DIN enclosure (mm). */
export const ENCLOSURE_DEPTH_MM = 120;

/**
 * Legacy board size guess (550×900×120 mm) before the DIN generator.
 * Kept only for docs / sizeNote comparison. Live RS-1/RS-2 boxes in
 * `cable-routes.yaml` are synced to the computed enclosure millimetres.
 */
export const LEGACY_BOARD_MM = { width: 550, height: 900, depth: 120 };

/** @deprecated Use LEGACY_BOARD_MM; alias kept for older call sites. */
export const ASSUMED_BOARD_MM = LEGACY_BOARD_MM;

/**
 * Catalogue of DIN / shelf components. Widths are real product families
 * rounded to whole millimetres (and usually to a whole number of modules).
 * @type {Record<string, { widthMm: number, heightMm?: number, label: string, modules?: number }>}
 */
export const COMPONENTS = {
  mcb_1p: { widthMm: 18, modules: 1, label: "MCB 1P" },
  mcb_2p: { widthMm: 36, modules: 2, label: "MCB 2P" },
  rcd_2p: { widthMm: 36, modules: 2, label: "RCD 2P" },
  rcd_4p: { widthMm: 72, modules: 4, label: "RCD 4P" },
  pe_bus: { widthMm: 72, modules: 4, label: "PE bus" },
  n_bus: { widthMm: 72, modules: 4, label: "N bus" },
  mains_inlet: { widthMm: 54, modules: 3, label: "Mains inlet" },
  psu_24v: { widthMm: 125, modules: 7, label: "24 V PSU" },
  psu_5v: { widthMm: 70, modules: 4, label: "5 V PSU" },
  poe_switch: { widthMm: 120, heightMm: 44, label: "UniFi PoE switch" },
  pwm_4ch: { widthMm: 72, modules: 4, label: "PWM amp 4ch" },
  pwm_8ch: { widthMm: 108, modules: 6, label: "PWM amp 8ch" },
  esp32_p4: { widthMm: 90, modules: 5, label: "ESP32-P4" },
  /** WAGO / Phoenix push-in terminal block pitch. */
  tb: { widthMm: 5.2, label: "TB" },
};

/** Preferred rail capacities (modules) tried when sizing the enclosure. */
export const RAIL_CAPACITY_CANDIDATES = [24, 36, 48, 54, 72];

/**
 * Signal colours for pinout / wire badges (CSS hex).
 * @type {Record<string, string>}
 */
export const SIGNAL_COLORS = {
  PWM_W: "#e67e22",
  PWM_C: "#3498db",
  PWM: "#9b59b6",
  SW_UP: "#27ae60",
  SW_DN: "#1abc9c",
  BLIND_UP: "#16a085",
  BLIND_DN: "#2ecc71",
  DOOR: "#e74c3c",
  MMWAVE: "#8e44ad",
  ETH: "#2980b9",
  V24: "#f1c40f",
  V5: "#f39c12",
  PE: "#27ae60",
  N: "#95a5a6",
  L: "#c0392b",
  default: "#7f8c8d",
};

/**
 * Provisional ESP32-P4 carrier pin map (logical header → GPIO).
 * ETH / boot pins are reserved and never assigned to field wiring.
 */
export const ESP32_P4_PINS = {
  reserved: [
    { pin: "EN", gpio: null, signal: "RESET" },
    { pin: "GPIO0", gpio: 0, signal: "BOOT" },
    { pin: "ETH_MDC", gpio: null, signal: "ETH" },
    { pin: "ETH_MDIO", gpio: null, signal: "ETH" },
    { pin: "ETH_TXD0", gpio: null, signal: "ETH" },
    { pin: "ETH_TXD1", gpio: null, signal: "ETH" },
    { pin: "ETH_RXD0", gpio: null, signal: "ETH" },
    { pin: "ETH_RXD1", gpio: null, signal: "ETH" },
  ],
  /** GPIOs available for PWM amp drive (signal to amp inputs, not power). */
  pwmGpios: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
  /** GPIOs available for dry-contact / UART field inputs. */
  inputGpios: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
};

/** Max PWM signal outputs driven by one ESP (matches pwmGpios length). */
export const ESP_MAX_PWM_CHANNELS = ESP32_P4_PINS.pwmGpios.length;

/** Prefer packing two 8-ch amps per ESP when channel count allows. */
export const ESP_PREFERRED_AMP_CHANNELS = 16;

export const PANEL_META = {
  1: {
    id: "panel-1",
    boardId: "RS-1",
    name: "Rozvaděč 1",
    room: "1.04 Technická místnost",
    roomId: 1.04,
    wall: "W-024",
    wallFace: "north",
    placementOpen: false,
  },
  2: {
    id: "panel-2",
    boardId: "RS-2",
    name: "Rozvaděč 2",
    room: "1.05 Chodba",
    roomId: 1.05,
    wall: "W-022",
    wallFace: "south",
    placementOpen: false,
  },
  3: {
    id: "panel-3",
    boardId: null,
    name: "Rozvaděč 3",
    room: "east wing (plan ~x 34.8 / y 9.9)",
    roomId: null,
    wall: null,
    wallFace: null,
    placementOpen: true,
  },
  4: {
    id: "panel-4",
    boardId: null,
    name: "Rozvaděč 4",
    room: "east wing (plan ~x 34.7 / y 5.4)",
    roomId: null,
    wall: null,
    wallFace: null,
    placementOpen: true,
  },
};

export const PROVISIONAL_BANNER =
  "PROVISIONAL — wiring & pinout subject to final spec";
