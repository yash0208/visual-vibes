#!/usr/bin/env python3
"""Tests for check_consistency.py and check_links.py against fixtures."""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parent / "skills" / "visual-vibes" / "scripts"
FIX = HERE / "fixtures"


def run(script, *args):
    return subprocess.run([sys.executable, str(SCRIPTS / script), *map(str, args)],
                          capture_output=True, text=True)


def test_consistency_passes_on_matching_model():
    r = run("check_consistency.py", FIX / "docs")
    assert "RESULT: PASS" in r.stdout, f"got:\n{r.stdout}\n{r.stderr}"


def test_links_detect_broken():
    r = run("check_links.py", FIX / "docs-badlinks")
    assert r.returncode == 1, f"expected fail, got:\n{r.stdout}"
    assert "broken link" in r.stdout
    assert "does-not-exist.md" in r.stdout


def test_secret_scan_warns_without_printing_value():
    r = run("check_links.py", FIX / "docs-badlinks", "--secret-scan", "--no-links")
    assert "possible secret" in r.stdout, f"got:\n{r.stdout}"
    # the actual fake secret value must NOT be echoed
    assert "AKIAIOSFODNN7EXAMPLE" not in r.stdout
    assert "ghp_0123456789" not in r.stdout


if __name__ == "__main__":
    failures = 0
    for name, fn in list(globals().items()):
        if name.startswith("test_") and callable(fn):
            try:
                fn()
                print(f"  PASS {name}")
            except AssertionError as e:
                print(f"  FAIL {name}: {e}")
                failures += 1
    sys.exit(1 if failures else 0)
