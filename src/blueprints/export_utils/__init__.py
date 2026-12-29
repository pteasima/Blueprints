"""Shared export helpers for build123d models.

Re-exports the symbols models historically imported from this package.
Prefer importing from the submodules for new code.
"""

from __future__ import annotations

from .html import _VIEWER_HTML, _viewer_iife, write_gltf_html_viewer
from .layers import (
    SECTION_HEAVY_WEIGHT,
    SECTION_LAYER_ORDER,
    SECTION_LAYERS,
    SECTION_LINE_WEIGHT,
    SECTION_PNG_WIDTH,
)
from .mesh import (
    _restore_labels,
    _shape_span,
    _stamp_element_labels,
    _stl_tolerance,
    _walk_shapes,
    element_node_name,
    export_shape,
    rewrite_glb_element_names,
    write_glb,
)
from .paths import (
    EXPORTS_DIR,
    REPO_ROOT,
    VIEWER_DIR,
    VIEWER_IIFE_PATH,
    ensure_export_dir,
    summarize_params,
)
from .preview import _write_viewer_assets, write_lazy_layers
from .section import _section_children, _section_to_xy, _write_png, export_section

__all__ = [
    "EXPORTS_DIR",
    "REPO_ROOT",
    "SECTION_HEAVY_WEIGHT",
    "SECTION_LAYER_ORDER",
    "SECTION_LAYERS",
    "SECTION_LINE_WEIGHT",
    "SECTION_PNG_WIDTH",
    "VIEWER_DIR",
    "VIEWER_IIFE_PATH",
    "_VIEWER_HTML",
    "_restore_labels",
    "_section_children",
    "_section_to_xy",
    "_shape_span",
    "_stamp_element_labels",
    "_stl_tolerance",
    "_viewer_iife",
    "_walk_shapes",
    "_write_png",
    "_write_viewer_assets",
    "element_node_name",
    "ensure_export_dir",
    "export_section",
    "export_shape",
    "rewrite_glb_element_names",
    "summarize_params",
    "write_glb",
    "write_gltf_html_viewer",
    "write_lazy_layers",
]
