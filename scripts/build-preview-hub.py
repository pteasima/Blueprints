#!/usr/bin/env python3
"""Build docs/index.html from docs/models (stdlib only — used by Pages CI)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from blueprints.preview_hub import (  # noqa: E402
    ensure_viewer_shell,
    stamp_hub_static_pages,
    write_preview_hub,
)


def main() -> int:
    if not ensure_viewer_shell():
        print(
            "No viewer build in src/blueprints/viewer/dist; run "
            "`npm ci && npm run build` there first.",
            file=sys.stderr,
        )
        return 1
    stamped = stamp_hub_static_pages()
    for page in stamped:
        print(f"cache-bust {page}")
    path = write_preview_hub()
    print(f"wrote {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
