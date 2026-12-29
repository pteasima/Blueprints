"""Cache-bust relative CSS/JS and ES-module imports on hub static pages."""

from __future__ import annotations

import hashlib
import re
from pathlib import Path

_HTML_ASSET_RE = re.compile(
    r"""(?P<attr>(?:href|src)=)(?P<q>["'])"""
    r"""(?P<path>\.{0,2}/[^"']+\.(?:css|m?js))(?:\?[^"']*)?(?P=q)""",
    re.IGNORECASE,
)
_JS_MODULE_SPEC_RE = re.compile(
    r"""(?:"""
    r"""import\s*\(\s*"""
    r"""|(?:import|export)\s+(?:[^"'()`;]*?\s+from\s+)?"""
    r""")"""
    r"""(?P<q>["'])(?P<path>\.{0,2}/[^"']+\.m?js)(?:\?[^"']*)?(?P=q)"""
)
_ASSET_DIGEST_LEN = 10
_HUB_PAGES_WITH_ASSETS = ("switch-lab.html", "panels.html")


def _asset_digest(path: Path) -> str:
    """Short content hash for a local CSS/JS file (cache-bust query value)."""
    return hashlib.sha256(path.read_bytes()).hexdigest()[:_ASSET_DIGEST_LEN]


def _resolve_page_asset(
    page_dir: Path, ref: str, preview_site_dir: Path
) -> Path | None:
    """Resolve a relative ``./`` / ``../`` asset ref against ``page_dir``."""
    if not (ref.startswith("./") or ref.startswith("../")):
        return None
    candidate = (page_dir / ref).resolve()
    try:
        candidate.relative_to(preview_site_dir.resolve())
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


def stamp_js_source(
    source: str, page_dir: Path, preview_site_dir: Path
) -> tuple[str, list[Path]]:
    """Rewrite relative module specs in code; return text + resolved targets."""
    non_code = _js_non_code_spans(source)
    targets: list[Path] = []
    pieces: list[str] = []
    cursor = 0
    for match in _JS_MODULE_SPEC_RE.finditer(source):
        if _in_spans(match.start(), non_code):
            continue
        quote = match.group("q")
        ref = match.group("path")
        spec_start, spec_end = match.start("q"), match.end()
        pieces.append(source[cursor:spec_start])
        target = _resolve_page_asset(page_dir, ref, preview_site_dir)
        if target is None:
            pieces.append(source[spec_start:spec_end])
        else:
            targets.append(target)
            digest = _asset_digest(target)
            pieces.append(f"{quote}{ref}?v={digest}{quote}")
        cursor = spec_end
    pieces.append(source[cursor:])
    return "".join(pieces), targets


def _stamp_js_module_imports(
    js_path: Path, preview_site_dir: Path, seen: set[Path] | None = None
) -> None:
    """Rewrite relative ``.js`` imports in ``js_path`` with ``?v=<hash of target>``."""
    if seen is None:
        seen = set()
    js_path = js_path.resolve()
    if js_path in seen or not js_path.is_file():
        return
    seen.add(js_path)
    text = js_path.read_text(encoding="utf-8")
    updated, targets = stamp_js_source(text, js_path.parent, preview_site_dir)
    if updated != text:
        js_path.write_text(updated, encoding="utf-8")
    for target in targets:
        _stamp_js_module_imports(target, preview_site_dir, seen)


def stamp_page_assets(html_path: Path, preview_site_dir: Path) -> bool:
    """Stamp relative ``.css`` / ``.js`` refs in one HTML page with content hashes."""
    html_path = html_path.resolve()
    if not html_path.is_file():
        return False
    page_dir = html_path.parent
    text = html_path.read_text(encoding="utf-8")

    for match in _HTML_ASSET_RE.finditer(text):
        ref = match.group("path")
        if not re.search(r"\.m?js$", ref, re.IGNORECASE):
            continue
        target = _resolve_page_asset(page_dir, ref, preview_site_dir)
        if target is not None:
            _stamp_js_module_imports(target, preview_site_dir)

    def repl(match: re.Match[str]) -> str:
        ref = match.group("path")
        target = _resolve_page_asset(page_dir, ref, preview_site_dir)
        if target is None:
            return match.group(0)
        digest = _asset_digest(target)
        return f'{match.group("attr")}{match.group("q")}{ref}?v={digest}{match.group("q")}'

    updated = _HTML_ASSET_RE.sub(repl, text)
    if updated != text:
        html_path.write_text(updated, encoding="utf-8")
    return True


def stamp_hub_static_pages(preview_site_dir: Path) -> list[Path]:
    """Cache-bust CSS/JS on hub pages that link local assets (not the viewer)."""
    stamped: list[Path] = []
    for name in _HUB_PAGES_WITH_ASSETS:
        path = preview_site_dir / name
        if stamp_page_assets(path, preview_site_dir):
            stamped.append(path)
    return stamped