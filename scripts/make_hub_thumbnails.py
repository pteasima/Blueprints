#!/usr/bin/env python3
"""Regenerate the hub thumbnails and icons in docs/hub/ (and docs/favicon.ico).

Not run by CI: the outputs are committed. Needs Pillow and cairosvg (the dev
install). Sources are existing renders under docs/ plus viewer / Switch
Playground captures, which are not committed; pass --captures DIR with
viewer-ground.png, viewer-obyvak.png and switch-lab.png (desktop captures at
device scale 2, 1200x800 CSS px, home=off) to refresh those three.

    python scripts/make_hub_thumbnails.py --captures /path/to/captures
"""

from __future__ import annotations

import argparse
import io
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
OUT = DOCS / "hub"
TW, TH = 480, 320


def cover(im: Image.Image, box: tuple[int, int, int, int] | None = None) -> Image.Image:
    if box:
        im = im.crop(box)
    w, h = im.size
    target = TW / TH
    if w / h > target:
        nw = int(h * target)
        x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    else:
        nh = int(w / target)
        y = (h - nh) // 2
        im = im.crop((0, y, w, y + nh))
    return im.resize((TW, TH), Image.LANCZOS)


def contain(im: Image.Image, pad: int = 12) -> Image.Image:
    canvas = Image.new("RGB", (TW, TH), (255, 255, 255))
    t = im.convert("RGB")
    t.thumbnail((TW - 2 * pad, TH - 2 * pad), Image.LANCZOS)
    canvas.paste(t, ((TW - t.width) // 2, (TH - t.height) // 2))
    return canvas


def save(im: Image.Image, name: str, quality: int = 72) -> None:
    im.convert("RGB").save(OUT / name, "WEBP", quality=quality, method=6)
    print(f"wrote docs/hub/{name}")


def panel_thumb() -> Image.Image:
    import cairosvg

    png = cairosvg.svg2png(url=str(DOCS / "panels" / "panel-1.svg"), output_width=900)
    p = Image.open(io.BytesIO(png)).convert("RGB")
    gray = p.convert("L")
    bbox = gray.point(lambda v: 255 if v < 240 else 0).getbbox() or (
        0,
        0,
        p.width,
        p.height,
    )
    x0, y0, x1, _ = bbox
    w = x1 - x0 + 40
    h = int(w * TH / TW)
    left = max(0, x0 - 20)
    top = max(0, y0 - 20)
    return p.crop((left, top, left + w, top + h)).resize((TW, TH), Image.LANCZOS)


def icons() -> None:
    size = 1024
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    brown = (154, 91, 46, 255)
    cream = (255, 248, 238, 255)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=220, fill=brown)
    d.polygon([(512, 190), (850, 470), (174, 470)], fill=cream)
    d.rectangle((250, 470, 774, 830), fill=cream)
    d.rectangle((440, 600, 584, 830), fill=brown)
    im.resize((180, 180), Image.LANCZOS).save(
        OUT / "apple-touch-icon.png", optimize=True
    )
    ico = im.resize((48, 48), Image.LANCZOS)
    for dest in (OUT / "favicon.ico", DOCS / "favicon.ico"):
        ico.save(dest, sizes=[(16, 16), (32, 32), (48, 48)])
    print("wrote icons")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument(
        "--captures", type=Path, help="directory with viewer/switch captures"
    )
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    if args.captures:
        g = Image.open(args.captures / "viewer-ground.png")
        o = Image.open(args.captures / "viewer-obyvak.png")
        s = Image.open(args.captures / "switch-lab.png")
        sx, sy = g.width / 1200, g.height / 800
        save(
            cover(
                g,
                tuple(
                    int(v * k) for v, k in zip((280, 280, 650, 530), (sx, sy, sx, sy))
                ),
            ),
            "model-ground-floor.webp",
        )
        save(
            cover(
                o,
                tuple(
                    int(v * k) for v, k in zip((280, 260, 650, 530), (sx, sy, sx, sy))
                ),
            ),
            "model-obyvak.webp",
        )
        save(cover(s, (40, 60, s.width - 40, s.height - 100)), "switch-playground.webp")
    save(panel_thumb(), "panels.webp", 80)
    for src, name in (
        ("previews/bedroom-1.11/plan.png", "plan-1-11.webp"),
        ("previews/electrical/1.02.png", "electrical-plans.webp"),
        ("previews/obyvak-contractor/07-cutaway-3d.png", "obyvak-contractor.webp"),
        ("previews/obyvak-subframe-3d.png", "obyvak-subframe.webp"),
        ("acoustics/layout-plan.png", "acoustics.webp"),
        ("previews/bathroom-1.20/bathroom-plan.png", "bathrooms.webp"),
        ("previews/materials/swatches.png", "materials.webp"),
    ):
        save(contain(Image.open(DOCS / src)), name, 80)
    icons()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
