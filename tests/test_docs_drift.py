"""Keep documented script paths and workflow comments in sync with the repository."""

from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[1]
# Design documents and historical records are outside this check.
DOCS = (
    "AGENTS.md",
    "README.md",
    "docs/viewer/Performance.md",
    "docs/viewer/index.html",
    "src/blueprints/viewer/README.md",
)
SCRIPT = re.compile(
    r"(?<![\w./:@$*-])"
    r"((?:\.\./|\./)*(?:scripts|tests|models|src)/[\w./-]+\.(?:py|mjs|cjs|js|sh))"
    r"(?![\w*?{])"
)
COUNTS = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
}
GLB_COUNT = re.compile(r"\b(" + "|".join(COUNTS) + r"|\d+)\s+GLBs\b", re.I)


def tracked_files():
    out = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT, text=True)
    return {p for p in out.split("\0") if p and (ROOT / p).is_file()}


def workflows():
    folder = ROOT / ".github/workflows"
    return sorted([*folder.glob("*.yml"), *folder.glob("*.yaml")])


def missing_scripts(text, source, tracked):
    missing = []
    for number, line in enumerate(text.splitlines(), 1):
        for match in SCRIPT.finditer(line):
            path = match.group(1)
            bases = ["", str(PurePosixPath(source).parent)]
            if source.startswith(".github/workflows/"):
                bases.append("src/blueprints/viewer")
            candidates = [posixpath.normpath(posixpath.join(base, path)) for base in bases]
            if not any(candidate in tracked for candidate in candidates):
                missing.append(f"{source}:{number}: {path}")
    return missing


def comment_blocks(text):
    blocks = []
    previous = -2
    for number, line in enumerate(text.splitlines(), 1):
        match = re.search(r"(?:^|\s)#(.*)", line)
        if not match:
            continue
        comment = match.group(1).strip()
        if blocks and number == previous + 1:
            blocks[-1] += " " + comment
        else:
            blocks.append(comment)
        previous = number
    return blocks


def workflow_comment_errors(text, files):
    errors = []
    data = yaml.safe_load(text) or {}
    sparse, pulls = set(), []
    for job in (data.get("jobs") or {}).values():
        for step in job.get("steps") or []:
            checkout = (step.get("with") or {}).get("sparse-checkout", "")
            sparse.update(p for p in str(checkout).split() if p.endswith(".glb"))
            for included in re.findall(
                r"""git\s+lfs\s+pull\b[^\n]*?--include(?:=|\s+)["']([^"']+)["']""",
                step.get("run") or "",
            ):
                pulls.append({p.strip() for p in included.split(",") if p.strip().endswith(".glb")})

    tests = yaml.safe_load((ROOT / ".github/workflows/tests.yml").read_text()) or {}
    triggers = tests.get("on", tests.get(True)) or {}  # YAML 1.1 reads "on" as True.
    tests_enabled = "pull_request" in triggers and "push" in triggers and bool(tests.get("jobs"))

    for block in comment_blocks(text):
        for path in re.findall(r"\.github/workflows/[\w-]+\.ya?ml\b", block):
            if path not in files:
                errors.append(f"missing workflow {path}")

        for match in GLB_COUNT.finditer(block):
            word = match.group(1).lower()
            claimed = int(word) if word.isdigit() else COUNTS[word]
            # Only literal file lists can be counted without downloading LFS objects.
            if sparse:
                targets = [("sparse checkout", sparse)]
            else:
                targets = []
            targets.extend(("LFS pull", group) for group in pulls)
            for label, group in targets:
                if any("*" in p or "?" in p for p in group):
                    continue
                if group and claimed != len(group):
                    errors.append(f"comment says {claimed} GLBs, but {label} has {len(group)}")

        for sentence in re.split(r"(?<=[.!?])\s+", block):
            subject = re.search(r"\bpytest\b", sentence, re.I) or "tests.yml" in sentence
            if tests_enabled and subject and re.search(r"\b(paused|disabled)\b", sentence, re.I):
                errors.append(
                    "comment says pytest is paused or disabled, but tests.yml runs "
                    f"on pull requests and pushes: {sentence}"
                )
    return sorted(set(errors))


@pytest.mark.parametrize(
    "source", [*DOCS, *[p.relative_to(ROOT).as_posix() for p in workflows()]]
)
def test_documented_script_paths_exist(source):
    errors = missing_scripts((ROOT / source).read_text(), source, tracked_files())
    assert not errors, "\n".join(errors)


@pytest.mark.parametrize("workflow", workflows(), ids=lambda p: p.name)
def test_workflow_comments_match_configuration(workflow):
    errors = workflow_comment_errors(workflow.read_text(), tracked_files())
    assert not errors, "\n".join(errors)


def test_drift_checks_detect_stale_text():
    files = tracked_files()
    assert missing_scripts("bash scripts/no-such-script.sh", "AGENTS.md", files) == [
        "AGENTS.md:1: scripts/no-such-script.sh"
    ]
    assert not missing_scripts(
        "bash scripts/cloud-agent-install.sh; node scripts/*.mjs; python models/<id>.py",
        "AGENTS.md",
        files,
    )

    text = (ROOT / ".github/workflows/model-budget.yml").read_text()
    stale = text.replace("three GLBs", "two GLBs")
    assert stale != text
    assert any("comment says 2 GLBs" in e for e in workflow_comment_errors(stale, files))

    lint = (ROOT / ".github/workflows/python-lint.yml").read_text()
    errors = workflow_comment_errors("# Pytest remains paused separately.\n" + lint, files)
    assert any("pytest is paused" in e for e in errors)
