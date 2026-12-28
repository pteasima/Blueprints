from pathlib import Path
import sys

from build123d import Box

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

from blueprints.export_utils import export_shape  # noqa: E402


def _demo_shape() -> Box:
    return Box(50, 40, 20)


def test_export_writes_glb_html_not_usdz(tmp_path, monkeypatch):
    import blueprints.export_utils as eu

    exports = tmp_path / "exports"
    artifacts = tmp_path / "artifacts"
    artifacts.mkdir()
    monkeypatch.setattr(eu, "EXPORTS_DIR", exports)
    monkeypatch.setenv("BLUEPRINTS_ARTIFACTS_DIR", str(artifacts))
    monkeypatch.setenv("BLUEPRINTS_SKIP_PREVIEW_SITE", "1")

    paths = export_shape(_demo_shape(), "demo_box", formats=("step", "stl"))

    assert paths["step"].exists()
    assert paths["stl"].exists()
    assert paths["glb"].exists()
    assert paths["html"].exists()
    assert paths["glb"].stat().st_size > 100
    assert "usdz" not in paths
    assert not paths["stl"].with_suffix(".usdz").exists()
    html = paths["html"].read_text(encoding="utf-8")
    assert "BlueprintsViewerBundle" in html
    assert "mountViewer" in html
    assert "data:model/vnd.usdz+zip;base64," not in html
    assert list(artifacts.iterdir()) == []


def test_preview_hub_updates_models_for_pages(tmp_path, monkeypatch, capsys):
    import blueprints.export_utils as eu
    import blueprints.preview_hub as ph

    exports = tmp_path / "exports"
    site = tmp_path / "docs"
    monkeypatch.setattr(eu, "EXPORTS_DIR", exports)
    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", site)
    monkeypatch.delenv("BLUEPRINTS_SKIP_PREVIEW_SITE", raising=False)
    monkeypatch.setenv("BLUEPRINTS_ALLOW_PREVIEW_SITE", "1")
    monkeypatch.setenv("BLUEPRINTS_PAGES_URL", "https://pteasima.github.io/Blueprints/")

    paths = export_shape(_demo_shape(), "demo_box", formats=("stl",))
    assert paths["preview_hub"] == site / "index.html"
    assert (site / "models" / "demo_box.glb").is_file()
    assert not (site / "models" / "demo_box.usdz").exists()
    assert (site / "viewer" / "viewer.js").is_file()
    assert (site / ".nojekyll").is_file()
    manifest = (site / "models" / "manifest.json").read_text(encoding="utf-8")
    assert '"id": "demo_box"' in manifest
    html = (site / "index.html").read_text(encoding="utf-8")
    assert "<script" not in html.lower()
    assert 'rel="ar"' not in html
    assert "data:model/vnd.usdz+zip;base64," not in html
    assert 'href="viewer/?m=demo_box"' in html
    assert ">demo_box</span>" in html
    assert ">Web 3D</span>" not in html
    assert "Otevřít" not in html
    assert "catbox" not in html
    out = capsys.readouterr().out
    assert "preview_url: https://pteasima.github.io/Blueprints/" in out


def test_excluded_hub_models_are_not_published(tmp_path, monkeypatch):
    import blueprints.preview_hub as ph

    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", tmp_path)
    monkeypatch.delenv("BLUEPRINTS_SKIP_PREVIEW_SITE", raising=False)
    monkeypatch.setenv("BLUEPRINTS_ALLOW_PREVIEW_SITE", "1")
    glb = tmp_path / "bath.glb"
    glb.write_bytes(b"glTF" + b"\x00" * 60)
    assert ph.publish_to_preview_site("bathroom_107", glb_path=glb) is None
    assert ph.publish_to_preview_site("bathroom_120", glb_path=glb) is None
    assert not (tmp_path / "models" / "bathroom_107.glb").exists()
    assert not (tmp_path / "models" / "bathroom_120.glb").exists()
    assert ph.publish_to_preview_site("demo_box", glb_path=glb) is not None
    assert (tmp_path / "models" / "demo_box.glb").is_file()
    manifest = (tmp_path / "models" / "manifest.json").read_text(encoding="utf-8")
    assert "bathroom_107" not in manifest
    assert "bathroom_120" not in manifest
    assert '"id": "demo_box"' in manifest


def test_build_preview_hub_script(tmp_path, monkeypatch):
    import blueprints.preview_hub as ph

    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", tmp_path)
    models = tmp_path / "models"
    models.mkdir()
    (models / "manifest.json").write_text(
        '[{"id": "demo", "label": "Demo Model"}]\n', encoding="utf-8"
    )
    (models / "demo.glb").write_bytes(b"glTF" + b"\x00" * 60)
    path = ph.write_preview_hub()
    html = path.read_text(encoding="utf-8")
    assert ">Demo Model</span>" in html
    assert 'href="viewer/?m=demo"' in html
    assert 'rel="ar"' not in html
    assert "data:model/vnd.usdz+zip;base64," not in html
    assert "prefers-color-scheme: dark" in html.lower()


def test_ensure_viewer_shell_copies_esm_build_and_cache_busts(tmp_path, monkeypatch):
    import blueprints.preview_hub as ph

    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", tmp_path)
    monkeypatch.setattr(ph, "REPO_ROOT", tmp_path)
    dist = tmp_path / "src" / "blueprints" / "viewer" / "dist"
    (dist / "chunks").mkdir(parents=True)
    (dist / "viewer.js").write_text("/* entry v1 */", encoding="utf-8")
    (dist / "chunks" / "editMode-AAAA.js").write_text("/* chunk */", encoding="utf-8")
    docs_viewer = tmp_path / "viewer"
    (docs_viewer / "chunks").mkdir(parents=True)
    (docs_viewer / "chunks" / "stale-ZZZZ.js").write_text("/* old */", encoding="utf-8")
    (docs_viewer / "viewer.iife.js").write_text("/* old iife */", encoding="utf-8")
    (docs_viewer / "index.html").write_text(
        '<script>const m = import("./viewer.js");</script>\n', encoding="utf-8"
    )
    assert ph.ensure_viewer_shell()
    html = (docs_viewer / "index.html").read_text(encoding="utf-8")
    assert 'import("./viewer.js?v=' in html
    assert (docs_viewer / "viewer.js").read_text(encoding="utf-8") == "/* entry v1 */"
    assert (docs_viewer / "chunks" / "editMode-AAAA.js").is_file()
    assert not (docs_viewer / "chunks" / "stale-ZZZZ.js").exists()
    assert not (docs_viewer / "viewer.iife.js").exists()
    # A changed chunk alone changes the stamp.
    (dist / "chunks" / "editMode-AAAA.js").write_text("/* chunk v2 */", encoding="utf-8")
    assert ph.ensure_viewer_shell()
    html2 = (docs_viewer / "index.html").read_text(encoding="utf-8")
    assert html2 != html
    assert 'import("./viewer.js?v=' in html2


def test_ensure_viewer_shell_without_build(tmp_path, monkeypatch):
    import blueprints.preview_hub as ph

    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", tmp_path)
    monkeypatch.setattr(ph, "REPO_ROOT", tmp_path)
    assert ph.ensure_viewer_shell() is False


def test_stamp_hub_static_pages_cache_busts_css_and_js(tmp_path, monkeypatch):
    """Hub pages must ship ?v= digests so Safari cannot keep a stale CSS/JS."""
    import blueprints.preview_hub as ph

    site = tmp_path / "docs"
    site.mkdir()
    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", site)

    (site / "switch-lab.css").write_text(".blinds{border-radius:50%}", encoding="utf-8")
    (site / "switch-lab-machine.js").write_text("export const n = 1;\n", encoding="utf-8")
    (site / "switch-lab-app.js").write_text(
        'import { n } from "./switch-lab-machine.js";\nexport default n;\n',
        encoding="utf-8",
    )
    (site / "switch-lab.html").write_text(
        '<link rel="stylesheet" href="./switch-lab.css"/>\n'
        '<script type="module" src="./switch-lab-app.js"></script>\n',
        encoding="utf-8",
    )
    (site / "panels.css").write_text(".stage{}", encoding="utf-8")
    (site / "panels-transform.mjs").write_text("export const k = 1;\n", encoding="utf-8")
    (site / "panels-app.js").write_text(
        'import { k } from "./panels-transform.mjs";\nexport default k;\n',
        encoding="utf-8",
    )
    (site / "panels.html").write_text(
        '<link rel="stylesheet" href="./panels.css"/>\n'
        '<script type="module" src="./panels-app.js"></script>\n',
        encoding="utf-8",
    )

    stamped = ph.stamp_hub_static_pages()
    assert {p.name for p in stamped} == {"switch-lab.html", "panels.html"}

    switch_html = (site / "switch-lab.html").read_text(encoding="utf-8")
    assert 'href="./switch-lab.css?v=' in switch_html
    assert 'src="./switch-lab-app.js?v=' in switch_html
    app = (site / "switch-lab-app.js").read_text(encoding="utf-8")
    assert 'from "./switch-lab-machine.js?v=' in app

    panels_html = (site / "panels.html").read_text(encoding="utf-8")
    assert 'href="./panels.css?v=' in panels_html
    assert 'src="./panels-app.js?v=' in panels_html
    panels_app = (site / "panels-app.js").read_text(encoding="utf-8")
    assert 'from "./panels-transform.mjs?v=' in panels_app

    css_stamp = switch_html.split("switch-lab.css?v=")[1].split('"')[0]
    assert len(css_stamp) == ph._ASSET_DIGEST_LEN

    # Idempotent: re-stamp keeps the same digests.
    ph.stamp_hub_static_pages()
    assert (site / "switch-lab.html").read_text(encoding="utf-8") == switch_html
    assert (site / "switch-lab-app.js").read_text(encoding="utf-8") == app
    assert (site / "panels-app.js").read_text(encoding="utf-8") == panels_app

    # A CSS edit must change the HTML stylesheet query (Safari cache bust).
    (site / "switch-lab.css").write_text(
        ".window-stage{display:block}", encoding="utf-8"
    )
    ph.stamp_hub_static_pages()
    switch_html2 = (site / "switch-lab.html").read_text(encoding="utf-8")
    assert 'href="./switch-lab.css?v=' in switch_html2
    css_stamp2 = switch_html2.split("switch-lab.css?v=")[1].split('"')[0]
    assert css_stamp2 != css_stamp

    # A dependency edit must change the importer's import ?v= and the script src.
    old_script = switch_html2.split("switch-lab-app.js?v=")[1].split('"')[0]
    (site / "switch-lab-machine.js").write_text("export const n = 2;\n", encoding="utf-8")
    ph.stamp_hub_static_pages()
    switch_html3 = (site / "switch-lab.html").read_text(encoding="utf-8")
    app3 = (site / "switch-lab-app.js").read_text(encoding="utf-8")
    assert 'from "./switch-lab-machine.js?v=' in app3
    assert app3 != app
    new_script = switch_html3.split("switch-lab-app.js?v=")[1].split('"')[0]
    assert new_script != old_script


def test_stamp_js_source_skips_comments_and_strings_stamps_side_effect(tmp_path, monkeypatch):
    """Import rewriter must ignore lookalikes in comments/strings; stamp side-effects."""
    import blueprints.preview_hub as ph

    site = tmp_path / "docs"
    site.mkdir()
    monkeypatch.setattr(ph, "PREVIEW_SITE_DIR", site)
    (site / "dep.js").write_text("export {};\n", encoding="utf-8")
    (site / "side.js").write_text("console.log(1);\n", encoding="utf-8")
    (site / "extra.mjs").write_text("export const x = 1;\n", encoding="utf-8")

    source = "\n".join(
        [
            '// import { n } from "./dep.js";',
            "/* import { n } from \"./dep.js\"; */",
            "const s = 'import { n } from \"./dep.js\";';",
            'const t = `import { n } from "./dep.js";`;',
            'import "./side.js";',
            'import { x } from "./extra.mjs";',
            'import { n } from "./dep.js";',
            "",
        ]
    )
    updated, targets = ph._stamp_js_source(source, site)
    assert '// import { n } from "./dep.js";' in updated
    assert '/* import { n } from "./dep.js"; */' in updated
    assert "const s = 'import { n } from \"./dep.js\";';" in updated
    assert 'const t = `import { n } from "./dep.js";`;' in updated
    assert 'import "./side.js?v=' in updated
    assert 'from "./extra.mjs?v=' in updated
    assert 'from "./dep.js?v=' in updated
    assert {p.name for p in targets} == {"side.js", "extra.mjs", "dep.js"}

    # Idempotent on already-stamped source.
    again, _ = ph._stamp_js_source(updated, site)
    assert again == updated
