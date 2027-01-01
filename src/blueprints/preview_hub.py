"""GitHub Pages web-viewer hub (no CAD dependencies — safe for CI)."""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import shutil
from pathlib import Path

from blueprints import hub_catalog, preview_stamp
from blueprints.repo_paths import REPO_ROOT

PREVIEW_SITE_DIR = REPO_ROOT / "docs"
_ASSET_DIGEST_LEN = preview_stamp._ASSET_DIGEST_LEN  # tests and callers
DEFAULT_PAGES_URL = "https://pteasima.github.io/Blueprints/"

_HUB_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<meta name="color-scheme" content="light dark"/>
<meta name="theme-color" content="#f4f1ec" media="(prefers-color-scheme: light)"/>
<meta name="theme-color" content="#1c1c1e" media="(prefers-color-scheme: dark)"/>
<title>Blueprints</title>
%%ICONS%%
<style>
  :root {
    color-scheme: light dark;
    --bg: #f4f1ec;
    --fg: #1c1c1e;
    --muted: #5c5c60;
    --card: #ffffff;
    --line: #e2ddd5;
    --accent: #9a5b2e;
    --thumb: #ebe6de;
    --shadow: 0 1px 2px rgba(40, 30, 20, 0.06), 0 6px 18px rgba(40, 30, 20, 0.05);
    --safe-t: env(safe-area-inset-top, 0px);
    --safe-b: env(safe-area-inset-bottom, 0px);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #1c1c1e;
      --fg: #f5f5f7;
      --muted: #a1a1a6;
      --card: #2c2c2e;
      --line: #3a3a3c;
      --accent: #e0a36b;
      --thumb: #3a3a3c;
      --shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    min-height: 100%;
    color: var(--fg);
    background: var(--bg);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-text-size-adjust: 100%;
  }
  main {
    width: min(72rem, 100%);
    margin: 0 auto;
    padding: calc(1.5rem + var(--safe-t)) 1rem calc(2.5rem + var(--safe-b));
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    margin: 0.25rem 0 1.5rem;
  }
  .brand img { width: 44px; height: 44px; border-radius: 11px; flex: none; }
  h1 {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }
  .tagline { margin: 0.2rem 0 0; font-size: 0.95rem; color: var(--muted); }
  .jump {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin: 0 -1rem 0.5rem;
    padding: 0.25rem 1rem 0.5rem;
  }
  .jump a {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 0.9rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--card);
    color: var(--fg);
    font-size: 0.9rem;
    font-weight: 500;
    text-decoration: none;
  }
  section { margin-top: 1.75rem; scroll-margin-top: 1rem; }
  h2 {
    margin: 0 0 0.75rem;
    font-size: 0.8rem;
    font-weight: 650;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
  .card {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--card);
    box-shadow: var(--shadow);
    overflow: hidden;
  }
  a.web {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    min-height: 3.5rem;
    color: var(--fg);
    text-decoration: none;
  }
  a.web:focus-visible, .jump a:focus-visible, .links a:focus-visible, summary:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: -3px;
  }
  .thumb {
    flex: none;
    width: 7.25rem;
    aspect-ratio: 3 / 2;
    object-fit: cover;
    background: var(--thumb);
    border-right: 1px solid var(--line);
    align-self: stretch;
    height: auto;
  }
  .thumb.blank {
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--accent);
    font-size: 1.6rem;
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
    padding: 0.6rem 0;
    flex: 1;
  }
  .title { font-size: 1.05rem; font-weight: 600; line-height: 1.25; }
  .detail { font-size: 0.86rem; color: var(--muted); line-height: 1.3; }
  .chevron {
    flex: none;
    padding-right: 0.9rem;
    color: var(--muted);
    font-size: 1.4rem;
    line-height: 1;
  }
  .links { border-top: 1px solid var(--line); }
  .links summary {
    cursor: pointer;
    padding: 0.65rem 1rem;
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--accent);
    min-height: 2.75rem;
  }
  .links ul {
    list-style: none;
    margin: 0;
    padding: 0 0.5rem 0.6rem;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
    gap: 0.25rem;
  }
  .links a {
    display: flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0.25rem 0.6rem;
    border-radius: 8px;
    color: var(--fg);
    text-decoration: none;
    font-size: 0.92rem;
  }
  .links a:hover, a.web:hover .title { color: var(--accent); }
  .docs .thumb { width: 3.5rem; aspect-ratio: 1; border-right: 0; margin: 0.5rem 0 0.5rem 0.75rem; border-radius: 10px; align-self: center; }
  .empty { margin: 0; padding: 1rem; text-align: center; color: var(--muted); }
  footer { margin-top: 2.5rem; color: var(--muted); font-size: 0.82rem; text-align: center; }
  @media (min-width: 40rem) {
    main { padding-left: 1.5rem; padding-right: 1.5rem; }
    .jump { margin-left: -1.5rem; margin-right: -1.5rem; padding-left: 1.5rem; padding-right: 1.5rem; }
    h1 { font-size: 2.1rem; }
    /* Fixed-width tracks + auto-fit: empty tracks collapse, so a section with
       fewer cards than fit is centred instead of hugging the left edge. */
    .grid {
      grid-template-columns: repeat(auto-fit, minmax(15rem, 17rem));
      justify-content: center;
      gap: 1rem;
    }
    .card a.web { flex-direction: column; align-items: stretch; gap: 0; flex: 1; }
    .thumb {
      width: 100%;
      border-right: 0;
      border-bottom: 1px solid var(--line);
      align-self: auto;
    }
    .thumb.blank { min-height: 6rem; }
    .text { padding: 0.8rem 1rem 0.9rem; }
    .chevron { display: none; }
    .docs .grid { grid-template-columns: repeat(auto-fit, minmax(18rem, 22rem)); }
    .docs .card a.web { flex-direction: row; align-items: center; gap: 0.75rem; }
    .docs .thumb { width: 3.25rem; margin: 0.6rem 0 0.6rem 0.75rem; border-bottom: 0; }
    .docs .text { padding: 0.6rem 0.75rem 0.6rem 0; }
  }
  @media (hover: hover) {
    .card { transition: transform 0.15s ease, box-shadow 0.15s ease; }
    .card:hover { transform: translateY(-2px); }
  }
</style>
</head>
<body>
<main>
  <header class="brand">
%%BRAND_ICON%%    <div>
      <h1>Blueprints</h1>
      <p class="tagline">RD Šíma · 3D models, drawings and tools</p>
    </div>
  </header>
%%JUMP%%
%%SECTIONS%%
  <footer>Blueprints · generated from the model repository</footer>
</main>
</body>
</html>
"""


def pages_url() -> str:
    return os.environ.get("BLUEPRINTS_PAGES_URL", DEFAULT_PAGES_URL).rstrip("/") + "/"


def preview_site_dir() -> Path:
    return PREVIEW_SITE_DIR


def models_dir() -> Path:
    return PREVIEW_SITE_DIR / "models"


# Composed into ground_floor; not published as standalone hub models.
EXCLUDED_HUB_MODELS = frozenset({"bathroom_107", "bathroom_120"})


def manifest_path() -> Path:
    return models_dir() / "manifest.json"


def load_manifest() -> list[dict[str, str]]:
    path = manifest_path()
    if not path.is_file():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise ValueError(f"Preview manifest must be a list: {path}")
    return data


def save_manifest(entries: list[dict[str, str]]) -> None:
    path = manifest_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")


def upsert_manifest(model_id: str, *, label: str | None = None) -> list[dict[str, str]]:
    entries = load_manifest()
    for entry in entries:
        if entry.get("id") == model_id:
            if label is not None:
                entry["label"] = label
            return entries
    entries.append({"id": model_id, "label": label or model_id})
    return entries


def _thumb_html(thumb: str, *, eager: bool, kind: str = "") -> str:
    site = preview_site_dir()
    if thumb and (site / thumb).is_file():
        loading = "eager" if eager else "lazy"
        priority = ' fetchpriority="high"' if eager else ""
        return (
            f'<img class="thumb" src="{html.escape(thumb, quote=True)}" alt="" '
            f'width="480" height="320" loading="{loading}" decoding="async"{priority}/>'
        )
    glyph = {"doc": "\u2261", "model": "\u25a3"}.get(kind, "\u25a6")
    return f'<span class="thumb blank" aria-hidden="true">{glyph}</span>'


def _card_html(
    href: str,
    label: str,
    *,
    detail: str = "",
    thumb: str = "",
    eager: bool = False,
    kind: str = "",
    links: list[dict[str, str]] | None = None,
    links_summary: str = "More",
) -> str:
    safe_href = html.escape(href, quote=True)
    detail_html = f'<span class="detail">{html.escape(detail)}</span>' if detail else ""
    card = (
        f'    <div class="card">\n'
        f'      <a class="web" href="{safe_href}">\n'
        f"        {_thumb_html(thumb, eager=eager, kind=kind)}\n"
        f'        <span class="text"><span class="title">{html.escape(label)}</span>'
        f"{detail_html}</span>\n"
        f'        <span class="chevron" aria-hidden="true">\u203a</span>\n'
        f"      </a>\n"
    )
    site = preview_site_dir()
    shown = [link for link in (links or []) if (site / link["requires"]).is_file()]
    if shown:
        items = "\n".join(
            f'        <li><a href="{html.escape(link["href"], quote=True)}">'
            f'{html.escape(link["label"])}</a></li>'
            for link in shown
        )
        card += (
            f'      <details class="links">\n'
            f"        <summary>{html.escape(links_summary)} ({len(shown)})</summary>\n"
            f"        <ul>\n{items}\n        </ul>\n"
            f"      </details>\n"
        )
    return card + "    </div>"


def _ordered_models(entries: list[dict[str, str]]) -> list[dict[str, str]]:
    first = [
        e for mid in hub_catalog.MODEL_ORDER_FIRST for e in entries if e["id"] == mid
    ]
    rest = [e for e in entries if e["id"] not in hub_catalog.MODEL_ORDER_FIRST]
    return first + rest


def _section_html(
    section_id: str, title: str, cards: list[str], extra_class: str = ""
) -> str:
    body = "\n".join(cards)
    cls = f' class="{extra_class}"' if extra_class else ""
    return (
        f'  <section id="{html.escape(section_id, quote=True)}"{cls} '
        f'aria-labelledby="{html.escape(section_id, quote=True)}-title">\n'
        f'    <h2 id="{html.escape(section_id, quote=True)}-title">{html.escape(title)}</h2>\n'
        f'    <div class="grid">\n{body}\n    </div>\n'
        f"  </section>"
    )


def _icon_links() -> tuple[str, str]:
    site = preview_site_dir()
    head: list[str] = []
    brand = ""
    if (site / "hub" / "favicon.svg").is_file():
        head.append('<link rel="icon" href="hub/favicon.svg" type="image/svg+xml"/>')
        brand = '    <img src="hub/favicon.svg" alt="" width="44" height="44"/>\n'
    if (site / "hub" / "favicon.ico").is_file():
        head.append('<link rel="icon" href="hub/favicon.ico" sizes="32x32"/>')
    if (site / "hub" / "apple-touch-icon.png").is_file():
        head.append('<link rel="apple-touch-icon" href="hub/apple-touch-icon.png"/>')
    return "\n".join(head), brand


def write_preview_hub(entries: list[dict[str, str]] | None = None) -> Path:
    """Regenerate docs/index.html from docs/models/manifest.json + the hub catalogue.

    The hub is generated at deploy time (and locally for smoke tests). It is
    gitignored. WebGL lives under docs/viewer/. Sections and their links come
    from blueprints.hub_catalog; an item is shown only if its file exists.
    """
    if entries is None:
        entries = load_manifest()
    site = preview_site_dir()
    models = models_dir()
    model_cards: list[str] = []
    for entry in _ordered_models(entries):
        model_id = entry["id"]
        label = entry.get("label") or model_id
        if not (models / f"{model_id}.glb").is_file():
            continue
        model_cards.append(
            _card_html(
                f"viewer/?m={html.escape(model_id, quote=True)}",
                hub_catalog.MODEL_DISPLAY_LABELS.get(model_id, label),
                detail=hub_catalog.MODEL_DETAILS.get(model_id, ""),
                thumb=hub_catalog.MODEL_THUMBS.get(model_id, ""),
                eager=len(model_cards) < 2,
                kind="model",
            )
        )
    if not model_cards:
        model_cards.append('    <p class="empty">No models yet</p>')

    sections: list[tuple[str, str]] = [("models", "3D models")]
    rendered = [_section_html("models", "3D models", model_cards)]
    for section in hub_catalog.sections():
        cards = [
            _card_html(
                item["href"],
                item["label"],
                detail=item.get("detail", ""),
                thumb=item.get("thumb", ""),
                kind=item.get("kind", ""),
                links=item.get("links"),
                links_summary=item.get("links_summary", "More"),
            )
            for item in section["items"]
            if (site / item["requires"]).is_file()
        ]
        if not cards:
            continue
        sections.append((section["id"], section["title"]))
        rendered.append(
            _section_html(
                section["id"],
                section["title"],
                cards,
                "docs" if section["id"] == "docs" else "",
            )
        )
    jump = ""
    if len(sections) > 1:
        chips = "\n".join(
            f'    <a href="#{html.escape(sid, quote=True)}">{html.escape(title)}</a>'
            for sid, title in sections
        )
        jump = f'  <nav class="jump" aria-label="Sections">\n{chips}\n  </nav>'
    icons, brand = _icon_links()
    page = (
        _HUB_HTML.replace("%%ICONS%%\n", (icons + "\n") if icons else "")
        .replace("%%BRAND_ICON%%", brand)
        .replace("%%JUMP%%\n", (jump + "\n") if jump else "")
        .replace("%%SECTIONS%%", "\n".join(rendered))
    )
    site.mkdir(parents=True, exist_ok=True)
    (site / ".nojekyll").write_text("", encoding="utf-8")
    index_path = site / "index.html"
    index_path.write_text(page, encoding="utf-8")
    return index_path


def preview_site_enabled() -> bool:
    if os.environ.get("BLUEPRINTS_SKIP_PREVIEW_SITE") == "1":
        return False
    if (
        "PYTEST_CURRENT_TEST" in os.environ
        and os.environ.get("BLUEPRINTS_ALLOW_PREVIEW_SITE") != "1"
    ):
        return False
    return True


def viewer_bundle_files(dist: Path) -> list[Path]:
    """The ES-module viewer build: dist/viewer.js plus dist/chunks/*.js, sorted."""
    entry = dist / "viewer.js"
    if not entry.is_file():
        return []
    chunks = (
        sorted((dist / "chunks").glob("*.js")) if (dist / "chunks").is_dir() else []
    )
    return [entry, *chunks]


def _stamp_js_source(source: str, page_dir: Path) -> tuple[str, list[Path]]:
    return preview_stamp.stamp_js_source(source, page_dir, PREVIEW_SITE_DIR)


def stamp_page_assets(html_path: Path) -> bool:
    """Stamp relative ``.css`` / ``.js`` refs in one HTML page with content hashes."""
    return preview_stamp.stamp_page_assets(html_path, PREVIEW_SITE_DIR)


def stamp_hub_static_pages() -> list[Path]:
    """Cache-bust CSS/JS on hub pages that link local assets (not the viewer)."""
    return preview_stamp.stamp_hub_static_pages(PREVIEW_SITE_DIR)


def ensure_viewer_shell() -> bool:
    """Copy the built viewer into docs/viewer/ and cache-bust its entry.

    ``npm run build`` in src/blueprints/viewer writes ``dist/viewer.js`` and its
    code-split ``dist/chunks/*.js`` (build.mjs); none of it is committed. This
    replaces ``docs/viewer/viewer.js`` and ``docs/viewer/chunks/`` with that
    build and stamps ``./viewer.js?v=<hash of entry and chunks>`` in
    index.html so Safari / CDN caches cannot serve a stale entry. Chunk names
    carry esbuild's content hash, so they need no stamp. Returns False when
    there is no build to copy (index.html is left as it is).
    """
    viewer_dir = PREVIEW_SITE_DIR / "viewer"
    viewer_dir.mkdir(parents=True, exist_ok=True)
    # The classic-script bundle published before code splitting.
    (viewer_dir / "viewer.iife.js").unlink(missing_ok=True)
    src_dist = REPO_ROOT / "src" / "blueprints" / "viewer" / "dist"
    src_files = viewer_bundle_files(src_dist)
    if src_files:
        (viewer_dir / "viewer.js").unlink(missing_ok=True)
        shutil.rmtree(viewer_dir / "chunks", ignore_errors=True)
        (viewer_dir / "chunks").mkdir()
        for src in src_files:
            rel = src.relative_to(src_dist)
            shutil.copy2(src, viewer_dir / rel)
    files = viewer_bundle_files(viewer_dir)
    if not files:
        return False
    h = hashlib.sha256()
    for f in files:
        h.update(f.relative_to(viewer_dir).as_posix().encode())
        h.update(b"\0")
        h.update(f.read_bytes())
    digest = h.hexdigest()[:10]
    index = viewer_dir / "index.html"
    if not index.is_file():
        return True
    html = index.read_text(encoding="utf-8")
    updated, n = re.subn(
        r'(["\'])\./viewer\.js(?:\?[^"\']*)?(["\'])',
        rf"\1./viewer.js?v={digest}\2",
        html,
        count=1,
    )
    materials_digest = sync_materials_site()
    if materials_digest:
        updated = re.sub(
            r'(materials/catalogue\.yaml)(?:\?v=[0-9a-f]*)?(["\'])',
            rf"\1?v={materials_digest}\2",
            updated,
            count=1,
        )
    if updated != html:
        index.write_text(updated, encoding="utf-8")
    return True


MATERIALS_CATALOGUE = REPO_ROOT / "inputs" / "materials" / "catalogue.yaml"


def sync_materials_site() -> str | None:
    """Publish the material catalogue as docs/materials/catalogue.yaml.

    The viewer's Realistic mode fetches it from ``<site>/materials/``. The
    textures it names already live (tracked) in docs/materials/<id>/; only
    the YAML sits in inputs/, so this copies that one file (gitignored, like
    docs/index.html). Stdlib only, because Pages CI runs this without the
    project's dependencies. Returns a short hash of the catalogue and its
    maps (cache-buster for the catalogue URL), or None without a catalogue.
    """
    if not MATERIALS_CATALOGUE.is_file():
        return None
    dest = PREVIEW_SITE_DIR / "materials" / "catalogue.yaml"
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(MATERIALS_CATALOGUE, dest)
    digest = hashlib.sha256(MATERIALS_CATALOGUE.read_bytes())
    textures = PREVIEW_SITE_DIR / "materials"
    for tex in sorted(textures.rglob("*.jpg")):
        digest.update(str(tex.relative_to(textures)).encode())
        digest.update(str(tex.stat().st_size).encode())
    return digest.hexdigest()[:10]


def publish_to_preview_site(
    model_name: str,
    *,
    glb_path: Path | None = None,
    label: str | None = None,
    scenes: list | None = None,
    part_groups: list | None = None,
    ifc_index: dict | None = None,
) -> Path | None:
    """Copy GLB into docs/models, sync viewer shell, rebuild local hub.

    Commits should include GLB (Git LFS), manifest, and docs/viewer/.
    `index.html` is regenerated by the pages workflow on push.
    When `scenes` is not None, also writes `docs/models/<id>.scenes.json`.
    When `part_groups` is not None, also writes `docs/models/<id>.parts.json`.
    When `ifc_index` is not None, also writes `docs/models/<id>.ifc.json`.
    Standalone bathroom models are excluded; they live on the ground-floor model.
    """
    if not preview_site_enabled():
        return None
    if model_name in EXCLUDED_HUB_MODELS:
        return None
    if not (glb_path is not None and glb_path.is_file()):
        return None
    models = models_dir()
    models.mkdir(parents=True, exist_ok=True)
    if glb_path is not None and glb_path.is_file():
        shutil.copy2(glb_path, models / f"{model_name}.glb")
    if scenes is not None:
        from blueprints.scenes import write_scenes_json

        write_scenes_json(model_name, scenes, models / f"{model_name}.scenes.json")
    if part_groups is not None:
        from blueprints.scenes import write_parts_json

        write_parts_json(model_name, part_groups, models / f"{model_name}.parts.json")
    if ifc_index is not None:
        dest = models / f"{model_name}.ifc.json"
        dest.write_text(
            json.dumps(ifc_index, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
    ensure_viewer_shell()
    stamp_hub_static_pages()
    entries = upsert_manifest(model_name, label=label)
    save_manifest(entries)
    index_path = write_preview_hub(entries)
    print(f"preview_url: {pages_url()}")
    print(f"viewer_url: {pages_url()}viewer/?m={model_name}")
    return index_path
