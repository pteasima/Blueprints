#!/usr/bin/env python3
"""Pixel-diff two PNGs. Exit 1 when the mismatch ratio exceeds the limit.

    python3 scripts/visual_diff.py golden.png actual.png diff.png 0.004
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageChops


# Per-channel delta treated as noise (anti-aliasing, subpixel text).
CHANNEL_TOLERANCE = 12


def main(argv: list[str]) -> int:
    if len(argv) != 4:
        print("usage: visual_diff.py golden.png actual.png diff.png max_ratio", file=sys.stderr)
        return 2
    golden_path, actual_path, diff_path, ratio_s = argv
    limit = float(ratio_s)
    golden = Image.open(golden_path).convert("RGB")
    actual = Image.open(actual_path).convert("RGB")
    if golden.size != actual.size:
        print(
            f"size mismatch {golden_path} {golden.size} vs {actual_path} {actual.size}",
            file=sys.stderr,
        )
        return 1
    delta = ImageChops.difference(golden, actual)
    pixels = golden.size[0] * golden.size[1]
    mismatched = 0
    mask = Image.new("RGB", golden.size, (0, 0, 0))
    src = delta.load()
    dst = mask.load()
    width, height = golden.size
    for y in range(height):
        for x in range(width):
            r, g, b = src[x, y]
            if r > CHANNEL_TOLERANCE or g > CHANNEL_TOLERANCE or b > CHANNEL_TOLERANCE:
                mismatched += 1
                dst[x, y] = (255, 0, 0)
    ratio = mismatched / pixels if pixels else 0.0
    Path(diff_path).parent.mkdir(parents=True, exist_ok=True)
    mask.save(diff_path)
    print(f"{Path(actual_path).name}: mismatch {mismatched}/{pixels} ({ratio:.4%}) limit {limit:.4%}")
    return 0 if ratio <= limit else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
