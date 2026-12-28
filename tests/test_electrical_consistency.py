"""Electrical consistency report runs cleanly and stays non-destructive."""

from __future__ import annotations

from blueprints.electrical_fixtures import (
    build_consistency_report,
    format_report,
    iter_fixtures,
    main,
)


def test_consistency_report_runs_and_is_structured():
    fixtures = iter_fixtures()
    report = build_consistency_report(fixtures)
    assert report.fixture_count == len(fixtures) > 0
    counts = report.finding_counts()
    assert set(counts) == {
        "unresolved_controls",
        "orphan_lights",
        "switches_without_controls",
        "missing_tags",
        "missing_rooms",
        "duplicate_tags",
        "open_questions",
        "position_unknown",
    }
    # Current house data: unique tags, every device in a space, Controls resolve.
    assert report.missing_tags == []
    assert report.missing_rooms == []
    assert report.duplicate_tags == []
    assert report.unresolved_controls == []
    # Orphans / missing Controls / Questions are real findings to surface, not
    # to auto-fix (docs/electrical/Questions.md).
    assert isinstance(report.orphan_lights, list)
    text = format_report(report)
    assert "Electrical consistency report" in text
    assert "Questions.md" in text


def test_report_cli_exits_zero(capsys):
    assert main(["report"]) == 0
    out = capsys.readouterr().out
    assert "Electrical consistency report" in out
    assert main(["report", "--json"]) == 0
    json_out = capsys.readouterr().out
    assert '"fixture_count"' in json_out
    assert '"orphan_lights"' in json_out
