"""Merge built docs/ trees into the pages-site content branch layout."""

from __future__ import annotations

import re
import shutil
from collections.abc import Iterable
from pathlib import Path

PREVIEW_UMBRELLA = "pr-preview"
_PREVIEW_DIR_RE = re.compile(r"^pr-(\d+)$")


def _clear_dir_except(dest: Path, keep_names: set[str]) -> None:
    if not dest.is_dir():
        dest.mkdir(parents=True, exist_ok=True)
        return
    for child in dest.iterdir():
        if child.name in keep_names:
            continue
        if child.is_dir() and not child.is_symlink():
            shutil.rmtree(child)
        else:
            child.unlink()


def _copy_tree(src: Path, dest: Path) -> None:
    dest.mkdir(parents=True, exist_ok=True)
    for child in src.iterdir():
        target = dest / child.name
        if child.is_dir() and not child.is_symlink():
            if target.exists():
                shutil.rmtree(target)
            shutil.copytree(child, target, symlinks=False)
        else:
            shutil.copy2(child, target)
    (dest / ".nojekyll").touch()


def merge_root(built_docs: Path, pages_site: Path) -> Path:
    """Replace site root with built_docs, preserving pr-preview/."""
    if not built_docs.is_dir():
        raise FileNotFoundError(f"built docs not found: {built_docs}")
    pages_site.mkdir(parents=True, exist_ok=True)
    _clear_dir_except(pages_site, {PREVIEW_UMBRELLA, ".git"})
    _copy_tree(built_docs, pages_site)
    return pages_site


def merge_preview(built_docs: Path, pages_site: Path, pr_number: int) -> Path:
    """Publish built_docs under pr-preview/pr-<N>/."""
    if pr_number < 1:
        raise ValueError(f"invalid PR number: {pr_number}")
    if not built_docs.is_dir():
        raise FileNotFoundError(f"built docs not found: {built_docs}")
    dest = pages_site / PREVIEW_UMBRELLA / f"pr-{pr_number}"
    if dest.exists():
        shutil.rmtree(dest)
    _copy_tree(built_docs, dest)
    (pages_site / ".nojekyll").touch()
    return dest


def remove_preview(pages_site: Path, pr_number: int) -> Path:
    """Delete pr-preview/pr-<N>/ (no-op if missing)."""
    if pr_number < 1:
        raise ValueError(f"invalid PR number: {pr_number}")
    dest = pages_site / PREVIEW_UMBRELLA / f"pr-{pr_number}"
    if dest.exists():
        shutil.rmtree(dest)
    umbrella = pages_site / PREVIEW_UMBRELLA
    if umbrella.is_dir() and not any(umbrella.iterdir()):
        umbrella.rmdir()
    (pages_site / ".nojekyll").touch()
    return dest


def list_preview_pr_numbers(pages_site: Path) -> list[int]:
    """Return PR numbers that currently have a ``pr-preview/pr-<N>/`` folder."""
    umbrella = pages_site / PREVIEW_UMBRELLA
    if not umbrella.is_dir():
        return []
    numbers: list[int] = []
    for child in umbrella.iterdir():
        if not child.is_dir() or child.is_symlink():
            continue
        match = _PREVIEW_DIR_RE.fullmatch(child.name)
        if match:
            numbers.append(int(match.group(1)))
    return sorted(numbers)


def prune_closed_previews(
    pages_site: Path, open_pr_numbers: Iterable[int]
) -> list[int]:
    """Remove ``pr-preview/pr-<N>/`` folders whose PRs are not in ``open_pr_numbers``.

    Keeps the production root and every open PR's preview. Callers that cannot
    list open PRs must skip this entirely (fail safe: prune nothing).
    """
    keep = {int(n) for n in open_pr_numbers if int(n) >= 1}
    removed: list[int] = []
    for pr_number in list_preview_pr_numbers(pages_site):
        if pr_number in keep:
            continue
        remove_preview(pages_site, pr_number)
        removed.append(pr_number)
    return removed


def preview_url(pages_base: str, pr_number: int) -> str:
    base = pages_base.rstrip("/") + "/"
    return f"{base}{PREVIEW_UMBRELLA}/pr-{pr_number}/"
