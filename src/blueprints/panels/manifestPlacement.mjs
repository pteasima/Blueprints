/**
 * Wall placement written to docs/panels/manifest.json for one panel.
 *
 * The ground-floor viewer (viewer/panelSchematics.js) draws the to-scale
 * DIN-rail schematic planes only for panels whose manifest `placement` has
 * an `origin` and is not `open`. In real-hardware mode `layout.placement`
 * is the DIN component graph, so the manifest used to get only
 * `placementMeta` ({open, provisionalSize}) and RS-1 / RS-2 vanished from
 * the viewer (#223). Hardware-mode panels take their wall coordinates from
 * the 3D board box in ground_floor.cables.json and their size from the
 * computed enclosure, the same rule as the legacy layout (layout.mjs).
 */
const m = (mm) => Math.round(mm * 10) / 10000;

export function manifestPlacement({ meta, layout, board, hardwareMode }) {
  if (!hardwareMode) return layout.placement || layout.placementMeta;
  const open = Boolean(meta?.placementOpen || layout.placementMeta?.open);
  if (open || !board || !Array.isArray(board.Origin)) return layout.placementMeta;
  const s = layout.summary.enclosure;
  return {
    origin: board.Origin,
    elevation: board.Elevation,
    refDirection: board.RefDirection,
    boardId: board.id,
    widthM: m(s.widthMm),
    heightM: m(s.heightMm),
    depthM: m(s.depthMm),
    provisionalSize: true,
    boardSynced: Boolean(layout.summary.boardSynced),
  };
}
