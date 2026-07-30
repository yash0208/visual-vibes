#!/usr/bin/env python3
"""validate_drawio.py — structural + semantic validation of draw.io XML.

Checks: well-formed XML, presence of mxGraphModel/root, unique cell ids, edges
reference existing source/target cells, and warns on required-but-empty labels.

Usage:
  python3 validate_drawio.py FILE.drawio [FILE2.drawio ...]
Exit: 0 = all valid, 1 = failures, 2 = usage error.
"""
from __future__ import annotations
import argparse, sys
import xml.etree.ElementTree as ET


def validate_one(path, errors, warnings):
    try:
        tree = ET.parse(path)
    except ET.ParseError as e:
        errors.append(f"{path}: malformed XML ({e})")
        return
    except FileNotFoundError:
        errors.append(f"{path}: not found")
        return

    root = tree.getroot()
    # draw.io files may wrap mxGraphModel inside <mxfile><diagram>...</diagram></mxfile>
    models = list(root.iter("mxGraphModel"))
    if not models:
        errors.append(f"{path}: no <mxGraphModel> found")
        return

    for model in models:
        rootel = model.find("root")
        if rootel is None:
            errors.append(f"{path}: mxGraphModel has no <root>")
            continue
        cells = rootel.findall("mxCell")
        ids = set()
        for c in cells:
            cid = c.get("id")
            if cid is None:
                errors.append(f"{path}: mxCell missing id")
                continue
            if cid in ids:
                errors.append(f"{path}: duplicate cell id '{cid}'")
            ids.add(cid)
        # edges: cells with edge="1" must have valid source/target
        for c in cells:
            if c.get("edge") == "1":
                for endkey in ("source", "target"):
                    end = c.get(endkey)
                    if end is not None and end not in ids:
                        errors.append(
                            f"{path}: edge '{c.get('id')}' {endkey} '{end}' "
                            f"references missing cell")
            # vertex with no value/label -> warn
            if c.get("vertex") == "1":
                val = (c.get("value") or "").strip()
                # containers/boundaries can legitimately be unlabeled; warn only
                if not val and c.get("style", "").find("group") == -1:
                    warnings.append(f"{path}: vertex '{c.get('id')}' has empty label")


def main():
    ap = argparse.ArgumentParser(description="Validate draw.io XML files.")
    ap.add_argument("files", nargs="+")
    args = ap.parse_args()

    errors, warnings = [], []
    for f in args.files:
        validate_one(f, errors, warnings)

    print("=== validate_drawio ===")
    for w in warnings:
        print(f"  WARN: {w}")
    for e in errors:
        print(f"  ERROR: {e}")
    if errors:
        print("RESULT: FAIL")
        return 1
    print(f"RESULT: PASS ({len(args.files)} file(s))")
    return 0


if __name__ == "__main__":
    sys.exit(main())
