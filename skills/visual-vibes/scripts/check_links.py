#!/usr/bin/env python3
"""check_links.py — validate local Markdown links + a light secret scan.

Checks repository-local links and image/diagram references in Markdown resolve to
existing files. Skips external URLs and anchors. Also warns (without printing the
value) when a generated artifact appears to contain a secret.

Usage:
  python3 check_links.py DIR [--secret-scan]
"""
from __future__ import annotations
import argparse, re, sys
from pathlib import Path

LINK_RE = re.compile(r'!?\[[^\]]*\]\(([^)]+)\)')
SECRET_PATTERNS = [
    re.compile(r'(?i)(api[_-]?key|secret|password|passwd|token)\s*[:=]\s*["\']?[A-Za-z0-9/\+_\-]{12,}'),
    re.compile(r'AKIA[0-9A-Z]{16}'),                      # AWS access key id
    re.compile(r'-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----'),
    re.compile(r'(?i)aws_secret_access_key\s*[:=]'),
    re.compile(r'xox[baprs]-[0-9A-Za-z-]{10,}'),          # slack token
    re.compile(r'gh[pousr]_[A-Za-z0-9]{20,}'),            # github token
]


def check_links(md_files, base, errors):
    for f in md_files:
        text = f.read_text(encoding="utf-8", errors="ignore")
        for m in LINK_RE.finditer(text):
            target = m.group(1).strip().split()[0]  # drop optional title
            if target.startswith(("http://", "https://", "mailto:", "#", "data:")):
                continue
            target = target.split("#")[0]
            if not target:
                continue
            resolved = (f.parent / target).resolve()
            if not resolved.exists():
                errors.append(f"{f}: broken link -> {target}")


def secret_scan(files, warnings):
    for f in files:
        try:
            text = f.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        for i, line in enumerate(text.splitlines(), 1):
            for pat in SECRET_PATTERNS:
                if pat.search(line):
                    warnings.append(f"{f}:{i}: possible secret (value not printed)")
                    break


def main():
    ap = argparse.ArgumentParser(description="Check local markdown links + secret scan.")
    ap.add_argument("dir")
    ap.add_argument("--secret-scan", action="store_true",
                    help="Also scan all files for secret-like content.")
    ap.add_argument("--no-links", action="store_true", help="Skip link checking.")
    args = ap.parse_args()

    base = Path(args.dir)
    if not base.exists():
        print(f"error: dir not found: {base}", file=sys.stderr)
        return 2

    md_files = list(base.rglob("*.md"))
    errors, warnings = [], []

    if not args.no_links:
        check_links(md_files, base, errors)

    if args.secret_scan:
        scan_targets = [p for p in base.rglob("*")
                        if p.is_file() and p.suffix in
                        (".md", ".mmd", ".drawio", ".json", ".yaml", ".yml", ".svg")]
        secret_scan(scan_targets, warnings)

    print("=== check_links ===")
    print(f"scanned {len(md_files)} markdown file(s)")
    for w in warnings:
        print(f"  WARN: {w}")
    for e in errors:
        print(f"  ERROR: {e}")
    if errors:
        print("RESULT: FAIL")
        return 1
    print("RESULT: PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
