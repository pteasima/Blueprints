"""Normalize 2D SVG/DXF exports so goldens ignore order and timestamps."""

from __future__ import annotations

import re

_GUID = re.compile(r"\{[0-9A-Fa-f-]{36}\}")
_STAMP = re.compile(r"\d+\.\d+\.\d+ @ \d{4}-\d{2}-\d{2}T[0-9:.+-]+")
_JULIAN = re.compile(r"^246\d{4}\.\d+$")
_GROUP = re.compile(r"<g [^>]*id=")


def normalize_svg(text: str) -> str:
    """Sort sibling ``path`` / ``circle`` lines inside each labelled group."""
    lines = text.splitlines()
    out: list[str] = []
    buf: list[str] = []
    in_group = False

    def flush() -> None:
        nonlocal buf
        if buf:
            out.extend(sorted(buf))
            buf = []

    for line in lines:
        if _GROUP.search(line):
            flush()
            in_group = True
            out.append(line)
            continue
        stripped = line.strip()
        if in_group and (stripped.startswith("<path") or stripped.startswith("<circle")):
            buf.append(line)
            continue
        flush()
        if stripped == "</g>":
            in_group = False
        out.append(line)
    flush()
    return "\n".join(out) + "\n"


def normalize_dxf(text: str) -> str:
    """Replace ezdxf GUIDs, save stamps, and Julian header dates."""
    out: list[str] = []
    for line in text.splitlines():
        stripped = line.strip()
        if _JULIAN.match(stripped):
            out.append("JULIAN")
            continue
        cleaned = _GUID.sub("{GUID}", line)
        cleaned = _STAMP.sub("STAMP", cleaned)
        out.append(cleaned)
    return "\n".join(out) + "\n"
