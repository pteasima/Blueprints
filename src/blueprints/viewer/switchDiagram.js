/**
 * SVG state diagram for a Home C switch node (PR D).
 * Built at runtime from wasm graph exports: Light mode and Blind mode lanes,
 * transitions labelled with trigger and action.
 */

const LANE_H = 56;
const NODE_W = 108;
const NODE_H = 28;
const PAD_X = 16;
const PAD_Y = 28;
const GAP_X = 28;

/**
 * @param {object} graph HomeCoreGraph for one profile
 * @returns {{ light: object[], blind: object[] }}
 */
export function laneStates(graph) {
  const light = [];
  const blind = [];
  for (const s of graph?.states || []) {
    if (s.mode === "blind") blind.push(s);
    else light.push(s);
  }
  return { light, blind };
}

/**
 * Layout positions for states in two horizontal lanes.
 * @param {object} graph
 */
export function layoutGraph(graph) {
  const lanes = laneStates(graph);
  /** @type {Map<number, { x: number, y: number, state: object }>} */
  const pos = new Map();
  const place = (list, laneY) => {
    list.forEach((s, i) => {
      pos.set(s.id, {
        x: PAD_X + i * (NODE_W + GAP_X),
        y: laneY,
        state: s,
      });
    });
  };
  place(lanes.light, PAD_Y);
  place(lanes.blind, PAD_Y + LANE_H + 36);
  const width =
    PAD_X * 2 +
    Math.max(lanes.light.length, lanes.blind.length, 1) * (NODE_W + GAP_X) -
    GAP_X;
  const height = PAD_Y + LANE_H + 36 + NODE_H + PAD_Y;
  return { pos, width, height, lanes };
}

/**
 * Build or update an SVG diagram for one rocker's snapshot.
 * @param {SVGSVGElement} svg
 * @param {object} snapshot from switchMachine.snapshot
 * @param {{ t?: (k: string) => string, now?: number }} [opts]
 */
export function renderSwitchDiagram(svg, snapshot, opts = {}) {
  const t = opts.t || ((k) => k);
  const graph = snapshot.graph;
  const { pos, width, height, lanes } = layoutGraph(graph);
  const now = opts.now ?? performance.now();

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", t("home.switchDiagram"));
  svg.replaceChildren();

  const ns = "http://www.w3.org/2000/svg";
  const el = (name, attrs = {}, text) => {
    const node = document.createElementNS(ns, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    if (text != null) node.textContent = text;
    return node;
  };

  svg.append(
    el("text", { x: PAD_X, y: 14, class: "bp-sw-lane" }, t("home.lightMode")),
  );
  if (lanes.blind.length) {
    svg.append(
      el("text", { x: PAD_X, y: PAD_Y + LANE_H + 22, class: "bp-sw-lane" }, t("home.blindMode")),
    );
  }

  // Transition edges (behind nodes).
  for (const tr of graph.transitions || []) {
    const a = pos.get(tr.from);
    const b = pos.get(tr.to);
    if (!a || !b) continue;
    const x1 = a.x + NODE_W / 2;
    const y1 = a.y + NODE_H / 2;
    const x2 = b.x + NODE_W / 2;
    const y2 = b.y + NODE_H / 2;
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2 - (a.y === b.y ? 10 : 0);
    const active =
      snapshot.lastTransition === tr.index && now - (snapshot.lastTransitionAt || 0) < 900;
    const path = el("path", {
      d: `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`,
      class: active ? "bp-sw-edge is-active" : "bp-sw-edge",
      fill: "none",
    });
    svg.append(path);
    const label = [tr.trigger, tr.action].filter(Boolean).join(" · ");
    if (label) {
      svg.append(
        el(
          "text",
          {
            x: midX,
            y: midY - 2,
            class: active ? "bp-sw-edge-label is-active" : "bp-sw-edge-label",
            "text-anchor": "middle",
          },
          label,
        ),
      );
    }
  }

  for (const [id, p] of pos) {
    const current = snapshot.stateId === id || snapshot.state === p.state.name;
    const g = el("g", { class: current ? "bp-sw-node is-current" : "bp-sw-node" });
    g.append(
      el("rect", {
        x: p.x,
        y: p.y,
        width: NODE_W,
        height: NODE_H,
        rx: 6,
        ry: 6,
      }),
    );
    g.append(
      el(
        "text",
        {
          x: p.x + NODE_W / 2,
          y: p.y + NODE_H / 2 + 4,
          "text-anchor": "middle",
          class: "bp-sw-node-label",
        },
        p.state.name.replace(/^LIGHT_|^BLIND_/, ""),
      ),
    );
    if (current && snapshot.holdProgress != null) {
      const w = NODE_W * snapshot.holdProgress;
      g.append(
        el("rect", {
          x: p.x,
          y: p.y + NODE_H - 3,
          width: w,
          height: 3,
          class: "bp-sw-hold",
        }),
      );
    }
    if (current && snapshot.idleCountdown != null) {
      const w = NODE_W * (1 - snapshot.idleCountdown);
      g.append(
        el("rect", {
          x: p.x,
          y: p.y + NODE_H - 3,
          width: Math.max(0, w),
          height: 3,
          class: "bp-sw-idle",
        }),
      );
    }
    svg.append(g);
  }
}

/**
 * Status label for one outbox row (PR E: pending / sent / failed / offline).
 * @param {object} item
 * @param {(k: string) => string} t
 * @param {boolean} live
 */
export function outboxStatusLabel(item, t, live) {
  const status = item?.status;
  if (status === "sent") return t("home.outboxSent");
  if (status === "failed") return t("home.outboxFailed");
  if (status === "pending" && live) return t("home.outboxPending");
  return t("home.outboxOffline");
}

/**
 * Fill a host element with the diagram, action log, and outbox for one rocker.
 * @param {HTMLElement} host
 * @param {object} snapshot
 * @param {{ t: (k: string) => string, live?: boolean }} opts
 */
export function renderSwitchPanel(host, snapshot, opts) {
  const t = opts.t;
  const live = Boolean(opts.live);
  host.replaceChildren();
  host.className = "bp-switch-panel";

  const title = document.createElement("div");
  title.className = "ifc-kicker";
  title.textContent = `${t("home.switchMachine")} · ${snapshot.rocker} · ${snapshot.profile}`;
  host.append(title);

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("bp-switch-diagram");
  renderSwitchDiagram(svg, snapshot, { t });
  host.append(svg);

  const stateLine = document.createElement("div");
  stateLine.className = "ifc-value";
  stateLine.textContent = `${t("home.currentState")}: ${snapshot.state}`;
  host.append(stateLine);

  const actions = document.createElement("div");
  actions.className = "ifc-note";
  if (!snapshot.recent.length) {
    actions.textContent = t("home.noSwitchActions");
  } else {
    actions.textContent = snapshot.recent
      .slice(0, 8)
      .map((a) => {
        const sec = (a.at / 1000).toFixed(1);
        return `${sec}s  ${a.name} → ${a.state}`;
      })
      .join("\n");
  }
  const actionsKick = document.createElement("div");
  actionsKick.className = "ifc-kicker";
  actionsKick.textContent = t("home.recentActions");
  host.append(actionsKick, actions);

  const outKick = document.createElement("div");
  outKick.className = "ifc-kicker";
  outKick.textContent = t("home.outbox");
  const out = document.createElement("div");
  out.className = "ifc-note";
  if (!snapshot.outbox.length) {
    out.textContent = t("home.outboxEmpty");
  } else {
    out.textContent = snapshot.outbox
      .slice(0, 16)
      .map((item) => {
        const st = outboxStatusLabel(item, t, live);
        return `#${item.seq} key=${item.key} val=${item.value} (${st})`;
      })
      .join("\n");
  }
  host.append(outKick, out);
}
