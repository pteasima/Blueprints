"""The generated Pages hub: grouped sections, order, labels, links, assets."""

from __future__ import annotations

import re
from html.parser import HTMLParser
from pathlib import Path

import pytest

from blueprints import hub_catalog
from blueprints import preview_hub as ph

DOCS = Path(__file__).resolve().parents[1] / "docs"


class _Links(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.hrefs: list[str] = []
        self.srcs: list[str] = []
        self.imgs: list[dict[str, str | None]] = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("href"):
            self.hrefs.append(a["href"])
        if tag in ("img", "link") and (a.get("src") or a.get("href")):
            self.srcs.append(a.get("src") or a.get("href"))
        if tag == "img":
            self.imgs.append(a)


def _parse(text: str) -> _Links:
    p = _Links()
    p.feed(text)
    return p


OLD_HUB_LINKS = (
    "viewer/?m=obyvak",
    "viewer/?m=ground_floor",
    "electrical/1.11.html",
    "switch-lab.html",
    "panels.html",
)


def test_hub_keeps_every_previous_link_and_groups_sections():
    page = ph.write_preview_hub().read_text(encoding="utf-8")
    links = _parse(page)
    for href in OLD_HUB_LINKS:
        assert href in links.hrefs, href
    ids = re.findall(r'<section id="([^"]+)"', page)
    assert ids == ["models", "electrical", "switch-playground", "studies", "docs"]
    for sid in ids:
        assert f"#{sid}" in links.hrefs


def test_hub_lists_main_house_first_and_spells_obyvak():
    page = ph.write_preview_hub().read_text(encoding="utf-8")
    assert page.index("viewer/?m=ground_floor") < page.index("viewer/?m=obyvak")
    assert ">Obývák</span>" in page
    assert ">Obyvak</span>" not in page
    # The locked manifest roster is unchanged.
    assert '"label": "Obyvak"' in (DOCS / "models" / "manifest.json").read_text(
        encoding="utf-8"
    )


def test_hub_links_and_assets_exist_and_images_are_lazy():
    page = ph.write_preview_hub().read_text(encoding="utf-8")
    links = _parse(page)
    for ref in links.hrefs + links.srcs:
        if ref.startswith("#") or "://" in ref:
            continue
        path = ref.split("?")[0].split("#")[0]
        target = DOCS / path
        if path.endswith("/"):
            target = target / "index.html"
        assert target.is_file(), ref
    assert "<script" not in page.lower()
    lazy = [img for img in links.imgs if img.get("class") == "thumb"]
    assert lazy, "hub has no thumbnails"
    assert all(img.get("loading") in ("lazy", "eager") for img in lazy)
    assert any(img.get("loading") == "lazy" for img in lazy)
    assert all(img.get("width") and img.get("height") for img in lazy)


def test_hub_has_favicon_and_apple_touch_icon_and_dark_mode():
    page = ph.write_preview_hub().read_text(encoding="utf-8")
    assert 'rel="icon" href="hub/favicon.svg"' in page
    assert 'rel="apple-touch-icon"' in page
    assert (DOCS / "favicon.ico").is_file()
    assert "prefers-color-scheme: dark" in page


def test_hub_weight_stays_small():
    page_path = ph.write_preview_hub()
    links = _parse(page_path.read_text(encoding="utf-8"))
    total = page_path.stat().st_size + (DOCS / "favicon.ico").stat().st_size
    for ref in set(links.srcs):
        total += (DOCS / ref).stat().st_size
    # Old hub: 3141 bytes of HTML. Budget from the backlog: +150 KB.
    assert total <= 3141 + 150 * 1024, total


def test_hub_hides_items_whose_files_are_missing(tmp_path, monkeypatch):
    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", tmp_path)
    models = tmp_path / "models"
    models.mkdir()
    (models / "manifest.json").write_text(
        '[{"id": "obyvak", "label": "Obyvak"}, {"id": "ground_floor", "label": "RD"}]\n',
        encoding="utf-8",
    )
    for mid in ("obyvak", "ground_floor"):
        (models / f"{mid}.glb").write_bytes(b"glTF" + b"\x00" * 60)
    (tmp_path / "panels.html").write_text("panels", encoding="utf-8")
    page = ph.write_preview_hub().read_text(encoding="utf-8")
    links = _parse(page)
    assert "panels.html" in links.hrefs
    assert "switch-lab.html" not in links.hrefs
    assert 'id="switch-playground"' not in page
    assert 'id="studies"' not in page
    assert "hub/" not in page  # no thumbnails or icons in this checkout
    assert links.hrefs.index("viewer/?m=ground_floor") < links.hrefs.index(
        "viewer/?m=obyvak"
    )


def test_catalogue_room_names_match_room_docs():
    for room, name in hub_catalog.ELECTRICAL_ROOMS:
        doc = DOCS / "electrical" / "rooms" / f"{room}.md"
        assert doc.is_file(), room
        assert doc.read_text(encoding="utf-8").startswith(f"# {room} {name}:"), room


SUBPAGES_WITH_BACK_LINK = {
    "electrical/1.11.html": "../",
    "skladba.html": "./",
    "panels.html": "./",
    "switch-lab.html": "./",
    "viewer/index.html": "../",
}


@pytest.mark.parametrize("page,back", sorted(SUBPAGES_WITH_BACK_LINK.items()))
def test_subpages_link_back_to_the_hub(page, back):
    text = (DOCS / page).read_text(encoding="utf-8")
    hrefs = _parse(text).hrefs
    assert back in hrefs or "./" + back in hrefs, (page, hrefs[:10])
