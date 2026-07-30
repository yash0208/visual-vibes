#!/usr/bin/env python3
"""Tests for validate_model.py against fixtures."""
import subprocess, sys, os
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPT = HERE.parent / "skills" / "visual-vibes" / "scripts" / "validate_model.py"
FIX = HERE / "fixtures" / "models"


def run(model):
    return subprocess.run([sys.executable, str(SCRIPT), str(model)],
                          capture_output=True, text=True)


def test_valid_model_passes():
    r = run(FIX / "valid-model.json")
    assert r.returncode == 0, f"expected pass, got:\n{r.stdout}\n{r.stderr}"
    assert "RESULT: PASS" in r.stdout


def test_broken_model_fails():
    r = run(FIX / "broken-model.json")
    assert r.returncode == 1, f"expected fail, got:\n{r.stdout}"
    assert "RESULT: FAIL" in r.stdout
    # should catch: duplicate id, bad confidence, missing parent, missing rel endpoint
    assert "duplicate id" in r.stdout
    assert "bad confidence" in r.stdout
    assert "not an element" in r.stdout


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
