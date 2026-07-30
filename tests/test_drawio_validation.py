#!/usr/bin/env python3
"""Tests for validate_drawio.py against fixtures."""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPT = HERE.parent / "skills" / "visual-vibes" / "scripts" / "validate_drawio.py"
FIX = HERE / "fixtures" / "drawio"


def run(f):
    return subprocess.run([sys.executable, str(SCRIPT), str(f)],
                          capture_output=True, text=True)


def test_valid_drawio_passes():
    r = run(FIX / "valid.drawio")
    assert r.returncode == 0, f"expected pass, got:\n{r.stdout}"
    assert "RESULT: PASS" in r.stdout


def test_broken_drawio_fails():
    r = run(FIX / "broken.drawio")
    assert r.returncode == 1, f"expected fail, got:\n{r.stdout}"
    assert "duplicate cell id" in r.stdout
    assert "references missing cell" in r.stdout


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
