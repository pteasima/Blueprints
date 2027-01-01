"""Shared solid-overlap helper for geometry tests."""


def overlap_volume(a, b) -> float:
    """Boolean overlap volume (mm³).

    build123d 0.13 returns a single shape from ``intersect``; 0.14 returns a
    ``ShapeList`` with no ``.volume``. Sum solid volumes; empty → 0.
    """
    ba, bb = a.bounding_box(), b.bounding_box()
    if (
        min(ba.max.X, bb.max.X) <= max(ba.min.X, bb.min.X)
        or min(ba.max.Y, bb.max.Y) <= max(ba.min.Y, bb.min.Y)
        or min(ba.max.Z, bb.max.Z) <= max(ba.min.Z, bb.min.Z)
    ):
        return 0.0
    hit = a.intersect(b)
    if hit is None or not hit:
        return 0.0
    solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
    return sum(float(s.volume) for s in solids if s is not None)
