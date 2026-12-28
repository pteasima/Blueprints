/**
 * Pull panel-assigned fixtures out of docs/models/ground_floor.ifc.json.
 */

/** Device codes that are indoor CCT lights needing Warm+Cool PWM. */
const LIGHT_CODE = "S";

/**
 * @param {unknown} value
 * @returns {Record<string, unknown> | null}
 */
function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? /** @type {Record<string, unknown>} */ (value) : null;
}

/**
 * Merge `yaml-ifc` (placement) and `Pset_YamlIfc` (Soupis cable / panel).
 * Pset_YamlIfc wins on overlapping keys so Panel / DeviceCode are authoritative.
 * @param {Record<string, unknown>} element
 * @returns {Record<string, unknown>}
 */
export function yamlIfcProps(element) {
  const sets = Array.isArray(element.propertySets) ? element.propertySets : [];
  /** @type {Record<string, unknown>} */
  const merged = {};
  for (const prefer of ["yaml-ifc", "Pset_YamlIfc"]) {
    for (const raw of sets) {
      const ps = asObject(raw);
      if (!ps) continue;
      if (String(ps.name || "") !== prefer) continue;
      Object.assign(merged, asObject(ps.properties) || {});
    }
  }
  return merged;
}

/**
 * True when the light cable is 4-core (CCT). 2-core → exterior / single channel.
 * @param {string | null | undefined} cableSpec
 */
export function isCctLight(cableSpec) {
  const spec = String(cableSpec || "").toUpperCase();
  if (!spec) return true;
  // CYKY 2x1.5 / 2x2.5 → exterior / single-channel (PlanNotes.md).
  if (/\b2\s*X\s*\d/.test(spec)) return false;
  return true;
}

/**
 * @param {object} opts
 * @param {Record<string, unknown>} opts.ifc
 * @returns {Map<number, import('./types.js').PanelFixture[]>}
 */
export function fixturesByPanel(ifc) {
  const elements = asObject(ifc?.elements) || {};
  /** @type {Map<number, import('./types.js').PanelFixture[]>} */
  const byPanel = new Map();

  for (const el of Object.values(elements)) {
    const element = asObject(el);
    if (!element) continue;
    const props = yamlIfcProps(element);
    const panelRaw = props.Panel;
    if (panelRaw == null || panelRaw === "") continue;
    const panel = Number(panelRaw);
    if (!Number.isFinite(panel) || panel < 1) continue;

    const deviceCode = String(props.DeviceCode ?? "").trim() || "?";
    const cableNumber =
      props.CableNumber == null || props.CableNumber === ""
        ? null
        : Number(props.CableNumber);
    const cableSpec = props.CableSpec == null ? null : String(props.CableSpec);
    const id = String(element.id || element.name || "").trim();
    if (!id) continue;

    /** @type {import('./types.js').PanelFixture} */
    const fixture = {
      id,
      panel,
      deviceCode,
      cableNumber: Number.isFinite(cableNumber) ? cableNumber : null,
      cableSpec,
      cableLength: props.CableLength == null ? null : Number(props.CableLength),
      note: props.Note == null ? null : String(props.Note),
      ifcType: String(element.type || ""),
      name: String(element.name || id),
    };

    if (!byPanel.has(panel)) byPanel.set(panel, []);
    byPanel.get(panel).push(fixture);
  }

  for (const list of byPanel.values()) {
    list.sort((a, b) => {
      const ca = a.cableNumber ?? 1e9;
      const cb = b.cableNumber ?? 1e9;
      if (ca !== cb) return ca - cb;
      return a.id.localeCompare(b.id);
    });
  }
  return byPanel;
}

/**
 * Classify a fixture for panel layout.
 * @param {import('./types.js').PanelFixture} fixture
 */
export function classifyFixture(fixture) {
  const code = fixture.deviceCode;
  if (code === LIGHT_CODE) {
    const cct = isCctLight(fixture.cableSpec);
    return {
      kind: "light",
      cct,
      pwmChannels: cct ? 2 : 1,
      label: cct ? "CCT light" : "exterior light",
    };
  }
  if (code === "V") return { kind: "switch", channels: 2, label: "wall button" };
  if (code === "2V") return { kind: "switch2", channels: 4, label: "double button" };
  if (code === "B") return { kind: "blind", channels: 2, label: "blind motor" };
  if (code === "M") return { kind: "door", channels: 1, label: "door/window contact" };
  if (code === "R") return { kind: "mmwave", channels: 1, label: "mmWave radar" };
  if (code === "E") return { kind: "ethernet", channels: 0, label: "RJ45 socket" };
  if (code === "W") return { kind: "wifi", channels: 0, label: "access point" };
  if (code === "C") return { kind: "camera", channels: 0, label: "PoE camera" };
  if (code === "O") return { kind: "gutter", channels: 1, label: "heated gutter" };
  if (code === "A") return { kind: "aliro", channels: 1, label: "Aliro reader" };
  return { kind: "other", channels: 0, label: code };
}

/**
 * @param {import('./types.js').PanelFixture[]} fixtures
 */
export function summarizeFixtures(fixtures) {
  const lights = [];
  const switches = [];
  const blinds = [];
  const sensors = [];
  const other = [];
  let pwmChannels = 0;

  for (const f of fixtures) {
    const c = classifyFixture(f);
    if (c.kind === "light") {
      lights.push({ fixture: f, ...c });
      pwmChannels += c.pwmChannels;
    } else if (c.kind === "switch" || c.kind === "switch2") {
      switches.push({ fixture: f, ...c });
    } else if (c.kind === "blind") {
      blinds.push({ fixture: f, ...c });
    } else if (c.kind === "door" || c.kind === "mmwave") {
      sensors.push({ fixture: f, ...c });
    } else {
      other.push({ fixture: f, ...c });
    }
  }
  return { lights, switches, blinds, sensors, other, pwmChannels };
}
