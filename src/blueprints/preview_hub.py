"""GitHub Pages web-viewer hub (no CAD dependencies — safe for CI)."""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import shutil
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
PREVIEW_SITE_DIR = REPO_ROOT / "docs"
DEFAULT_PAGES_URL = "https://pteasima.github.io/Blueprints/"

# Relative CSS/JS refs in hub HTML (switch-lab, panels, …). GitHub Pages serves
# them with Cache-Control: max-age=600; without ?v=<hash>, Safari keeps a stale
# stylesheet after a deploy (new HTML + old CSS — e.g. the circular blinds bubble).
_HTML_ASSET_RE = re.compile(
    r"""(?P<attr>(?:href|src)=)(?P<q>["'])"""
    r"""(?P<path>\.{0,2}/[^"']+\.(?:css|m?js))(?:\?[^"']*)?(?P=q)""",
    re.IGNORECASE,
)
# Relative module specifier after import / export / import( — applied only in
# code (comments and string/template literals are skipped by the scanner).
# ``.mjs`` as well as ``.js`` (panels-app → panels-transform.mjs).
_JS_MODULE_SPEC_RE = re.compile(
    r"""(?:"""
    r"""import\s*\(\s*"""
    r"""|(?:import|export)\s+(?:[^"'()`;]*?\s+from\s+)?"""
    r""")"""
    r"""(?P<q>["'])(?P<path>\.{0,2}/[^"']+\.m?js)(?:\?[^"']*)?(?P=q)"""
)
_ASSET_DIGEST_LEN = 10
# Pages whose local CSS/JS need stamping. viewer/index.html is handled by
# ensure_viewer_shell (entry + chunks hash); index.html is inline CSS only.
_HUB_PAGES_WITH_ASSETS = ("switch-lab.html", "panels.html")

_HUB_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>Blueprints</title>
<style>
  :root {
    color-scheme: light dark;
    --bg: #f4f1ec;
    --fg: #1c1c1e;
    --muted: #5c5c60;
    --card: #ffffff;
    --line: #d2d2d7;
    --chevron: #6e6e73;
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
      --chevron: #a1a1a6;
    }
  }
  html, body {
    margin: 0;
    min-height: 100%;
    color: var(--fg);
    background: var(--bg);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  main {
    box-sizing: border-box;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    gap: 1.5rem;
    width: min(26rem, 100%);
    margin: 0 auto;
    padding: calc(2rem + var(--safe-t)) 1.25rem calc(2.5rem + var(--safe-b));
  }
  .brand {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  h1 {
    margin: 0;
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }
  .tagline {
    margin: 0;
    font-size: 1rem;
    color: var(--muted);
  }
  .models {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--card);
    overflow: hidden;
  }
  a.web {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 3.25rem;
    padding: 0.85rem 1rem;
    border-bottom: 1px solid var(--line);
    color: var(--fg);
    text-decoration: none;
    font-size: 1.05rem;
    font-weight: 600;
  }
  a.web:last-child { border-bottom: 0; }
  a.web .chevron {
    color: var(--chevron);
    font-weight: 500;
    font-size: 1.25rem;
    line-height: 1;
  }
  .empty {
    margin: 0;
    padding: 1rem;
    text-align: center;
    color: var(--muted);
    font-size: 0.95rem;
  }
</style>
</head>
<body>
<main>
  <header class="brand">
    <h1>Blueprints</h1>
    <p class="tagline">3D models in the browser</p>
  </header>
  <div class="models">
%%BUTTONS%%
  </div>
%%PLANS%%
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


def _web_button_html(model_id: str, label: str) -> str:
    href = f"viewer/?m={html.escape(model_id, quote=True)}"
    safe_label = html.escape(label)
    return (
        f'    <a class="web" href="{href}">\n'
        f"      <span>{safe_label}</span>\n"
        f'      <span class="chevron" aria-hidden="true">›</span>\n'
        f"    </a>"
    )


def write_preview_hub(entries: list[dict[str, str]] | None = None) -> Path:
    """Regenerate docs/index.html from docs/models/manifest.json + GLB assets.

    The hub is generated at deploy time (and locally for smoke tests). It is
    gitignored. WebGL lives under docs/viewer/.
    """
    if entries is None:
        entries = load_manifest()
    buttons: list[str] = []
    models = models_dir()
    for entry in entries:
        model_id = entry["id"]
        label = entry.get("label") or model_id
        glb_path = models / f"{model_id}.glb"
        if not glb_path.is_file():
            continue
        buttons.append(_web_button_html(model_id, label))
    body = "\n".join(buttons) if buttons else '    <p class="empty">No models yet</p>'
    extras: list[str] = []
    if (PREVIEW_SITE_DIR / "electrical" / "1.11.html").is_file():
        extras.append(
            '    <a class="web" href="electrical/1.11.html">\n'
            "      <span>1.11 Ložnice — půdorys</span>\n"
            '      <span class="chevron" aria-hidden="true">›</span>\n'
            "    </a>"
        )
    if (PREVIEW_SITE_DIR / "switch-lab.html").is_file():
        extras.append(
            '    <a class="web" href="switch-lab.html">\n'
            "      <span>Switch Playground</span>\n"
            '      <span class="chevron" aria-hidden="true">›</span>\n'
            "    </a>"
        )
    if (PREVIEW_SITE_DIR / "panels.html").is_file():
        extras.append(
            '    <a class="web" href="panels.html">\n'
            "      <span>Panel schematics</span>\n"
            '      <span class="chevron" aria-hidden="true">›</span>\n'
            "    </a>"
        )
    plans = ""
    if extras:
        plans = '  <div class="models">\n' + "\n".join(extras) + "\n  </div>"
    page = _HUB_HTML.replace("%%BUTTONS%%", body).replace("%%PLANS%%", plans)
    PREVIEW_SITE_DIR.mkdir(parents=True, exist_ok=True)
    (PREVIEW_SITE_DIR / ".nojekyll").write_text("", encoding="utf-8")
    index_path = PREVIEW_SITE_DIR / "index.html"
    index_path.write_text(page, encoding="utf-8")
    return index_path


def preview_site_enabled() -> bool:
    if os.environ.get("BLUEPRINTS_SKIP_PREVIEW_SITE") == "1":
        return False
    if "PYTEST_CURRENT_TEST" in os.environ and os.environ.get(
        "BLUEPRINTS_ALLOW_PREVIEW_SITE"
    ) != "1":
        return False
    return True


def viewer_bundle_files(dist: Path) -> list[Path]:
    """The ES-module viewer build: dist/viewer.js plus dist/chunks/*.js, sorted."""
    entry = dist / "viewer.js"
    if not entry.is_file():
        return []
    chunks = sorted((dist / "chunks").glob("*.js")) if (dist / "chunks").is_dir() else []
    return [entry, *chunks]


def _asset_digest(path: Path) -> str:
    """Short content hash for a local CSS/JS file (cache-bust query value)."""
    return hashlib.sha256(path.read_bytes()).hexdigest()[:_ASSET_DIGEST_LEN]


def _resolve_page_asset(page_dir: Path, ref: str) -> Path | None:
    """Resolve a relative ``./`` / ``../`` asset ref against ``page_dir``."""
    if not (ref.startswith("./") or ref.startswith("../")):
        return None
    candidate = (page_dir / ref).resolve()
    try:
        candidate.relative_to(PREVIEW_SITE_DIR.resolve())
    except ValueError:
        return None
    return candidate if candidate.is_file() else None


def _js_non_code_spans(source: str) -> list[tuple[int, int]]:
    """Return ``[start, end)`` spans of comments and string/template literals.

    Used to ignore import lookalikes inside ``//``, ``/*…*/``, ``'…'``, ``"…"``,
    and `` `…` `` (whole templates, including ``${…}``).
    """
    spans: list[tuple[int, int]] = []
    n = len(source)
    i = 0
    while i < n:
        ch = source[i]
        nxt = source[i + 1] if i + 1 < n else ""

        if ch == "/" and nxt == "/":
            end = source.find("\n", i + 2)
            spans.append((i, n if end < 0 else end))
            i = n if end < 0 else end
            continue

        if ch == "/" and nxt == "*":
            end = source.find("*/", i + 2)
            if end < 0:
                spans.append((i, n))
                break
            spans.append((i, end + 2))
            i = end + 2
            continue

        if ch in "'\"":
            quote = ch
            j = i + 1
            while j < n:
                c = source[j]
                if c == "\\":
                    j += 2
                    continue
                if c == quote or c == "\n":
                    if c == quote:
                        j += 1
                    break
                j += 1
            spans.append((i, j))
            i = j
            continue

        if ch == "`":
            j = i + 1
            depth = 0
            while j < n:
                c = source[j]
                if c == "\\":
                    j += 2
                    continue
                if c == "`" and depth == 0:
                    j += 1
                    break
                if c == "$" and j + 1 < n and source[j + 1] == "{":
                    depth += 1
                    j += 2
                    continue
                if c == "{" and depth > 0:
                    depth += 1
                    j += 1
                    continue
                if c == "}" and depth > 0:
                    depth -= 1
                    j += 1
                    continue
                j += 1
            spans.append((i, j))
            i = j
            continue

        i += 1
    return spans


def _in_spans(index: int, spans: list[tuple[int, int]]) -> bool:
    for start, end in spans:
        if start <= index < end:
            return True
        if start > index:
            return False
    return False


def _stamp_js_source(source: str, page_dir: Path) -> tuple[str, list[Path]]:
    """Rewrite relative module specs in code; return text + resolved targets."""
    non_code = _js_non_code_spans(source)
    targets: list[Path] = []
    pieces: list[str] = []
    cursor = 0
    for match in _JS_MODULE_SPEC_RE.finditer(source):
        # Specifier quotes are string literals; the match is real code iff the
        # ``import`` / ``export`` keyword itself sits outside non-code spans.
        if _in_spans(match.start(), non_code):
            continue
        quote = match.group("q")
        ref = match.group("path")
        # Replace only the quoted specifier; leave import/from/import( alone.
        spec_start, spec_end = match.start("q"), match.end()
        pieces.append(source[cursor:spec_start])
        target = _resolve_page_asset(page_dir, ref)
        if target is None:
            pieces.append(source[spec_start:spec_end])
        else:
            targets.append(target)
            digest = _asset_digest(target)
            pieces.append(f"{quote}{ref}?v={digest}{quote}")
        cursor = spec_end
    pieces.append(source[cursor:])
    return "".join(pieces), targets


def _stamp_js_module_imports(js_path: Path, seen: set[Path] | None = None) -> None:
    """Rewrite relative ``.js`` imports in ``js_path`` with ``?v=<hash of target>``.

    Walks the import graph so a dependency change busts every importer that
    names it. Skips comments and string/template literals. Covers ``import``,
    ``export … from``, side-effect ``import "./x.js"``, and ``import()``.
    Idempotent: existing ``?v=`` values are replaced.
    """
    if seen is None:
        seen = set()
    js_path = js_path.resolve()
    if js_path in seen or not js_path.is_file():
        return
    seen.add(js_path)
    text = js_path.read_text(encoding="utf-8")
    updated, targets = _stamp_js_source(text, js_path.parent)
    if updated != text:
        js_path.write_text(updated, encoding="utf-8")
    for target in targets:
        _stamp_js_module_imports(target, seen)


def stamp_page_assets(html_path: Path) -> bool:
    """Stamp relative ``.css`` / ``.js`` refs in one HTML page with content hashes.

    Also stamps relative ES-module imports inside those JS files. Returns True
    when the HTML file exists and was considered (whether or not bytes changed).
    """
    html_path = html_path.resolve()
    if not html_path.is_file():
        return False
    page_dir = html_path.parent
    text = html_path.read_text(encoding="utf-8")

    # Stamp imports inside referenced modules first so the script src hash
    # covers a file whose import lines already name dependency digests.
    for match in _HTML_ASSET_RE.finditer(text):
        ref = match.group("path")
        if not re.search(r"\.m?js$", ref, re.IGNORECASE):
            continue
        target = _resolve_page_asset(page_dir, ref)
        if target is not None:
            _stamp_js_module_imports(target)

    def repl(match: re.Match[str]) -> str:
        ref = match.group("path")
        target = _resolve_page_asset(page_dir, ref)
        if target is None:
            return match.group(0)
        digest = _asset_digest(target)
        return f'{match.group("attr")}{match.group("q")}{ref}?v={digest}{match.group("q")}'

    updated = _HTML_ASSET_RE.sub(repl, text)
    if updated != text:
        html_path.write_text(updated, encoding="utf-8")
    return True


def stamp_hub_static_pages() -> list[Path]:
    """Cache-bust CSS/JS on hub pages that link local assets (not the viewer).

    Called from the Pages hub build so every deploy that changes CSS or JS
    gets a new ``?v=`` on ``<link>`` / ``<script>`` (and on relative imports
    inside those scripts). Returns the HTML paths that existed and were stamped.
    """
    stamped: list[Path] = []
    for name in _HUB_PAGES_WITH_ASSETS:
        path = PREVIEW_SITE_DIR / name
        if stamp_page_assets(path):
            stamped.append(path)
    return stamped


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
