#!/usr/bin/env python3
"""check_consistency.py — cross-artifact consistency between the canonical model
and diagram manifests.

Ensures every diagram element/edge references a model id (or is explicitly marked
illustrative), and that manifests declare an authoritative source per diagram.

Usage:
  python3 check_consistency.py DOCS_DIR
    (expects DOCS_DIR/evidence/architecture-model.json and
     DOCS_DIR/diagrams/manifests/*.yaml|*.json)
  python3 check_consistency.py --model MODEL.json --manifests DIR
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path


def load_json(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def load_manifest(p: Path):
    text = p.read_text(encoding="utf-8")
    if p.suffix in (".json",):
        return json.loads(text)
    # minimal YAML-ish parse: rely on json if it's json, else naive line parse
    try:
        import yaml  # type: ignore
        return yaml.safe_load(text)
    except ImportError:
        return _naive_yaml(text)


def _naive_yaml(text):
    """Very small subset parser for flat manifests + a list of element/edge ids.
    Supports:  key: value   and   key:\n  - item
    """
    data, cur_list_key = {}, None
    for raw in text.splitlines():
        if not raw.strip() or raw.strip().startswith("#"):
            continue
        if raw.lstrip().startswith("- "):
            item = raw.strip()[2:].strip().strip('"\'')
            if cur_list_key:
                data.setdefault(cur_list_key, []).append(item)
            continue
        if ":" in raw:
            key, _, val = raw.strip().partition(":")
            key, val = key.strip(), val.strip().strip('"\'')
            if val == "":
                cur_list_key = key
                data.setdefault(key, [])
            else:
                cur_list_key = None
                data[key] = val
    return data


def main():
    ap = argparse.ArgumentParser(description="Cross-artifact consistency check.")
    ap.add_argument("docs_dir", nargs="?", help="docs/architecture dir")
    ap.add_argument("--model")
    ap.add_argument("--manifests")
    args = ap.parse_args()

    if args.docs_dir:
        base = Path(args.docs_dir)
        model_path = Path(args.model) if args.model else base / "evidence" / "architecture-model.json"
        man_dir = Path(args.manifests) if args.manifests else base / "diagrams" / "manifests"
    else:
        if not (args.model and args.manifests):
            print("error: provide DOCS_DIR or both --model and --manifests", file=sys.stderr)
            return 2
        model_path, man_dir = Path(args.model), Path(args.manifests)

    errors, warnings = [], []

    if not model_path.exists():
        print(f"error: model not found: {model_path}", file=sys.stderr)
        return 2
    model = load_json(model_path)
    el_ids = {e.get("id") for e in model.get("elements", []) or []}
    rel_ids = {r.get("id") for r in model.get("relationships", []) or []}

    manifests = []
    if man_dir.exists():
        manifests = [p for p in man_dir.iterdir()
                     if p.suffix in (".yaml", ".yml", ".json")]
    if not manifests:
        warnings.append(f"no diagram manifests found in {man_dir}")

    for mp in manifests:
        m = load_manifest(mp)
        if not isinstance(m, dict):
            warnings.append(f"{mp.name}: could not parse manifest")
            continue
        if not m.get("source"):
            errors.append(f"{mp.name}: no authoritative 'source' declared")
        illustrative = str(m.get("illustrative", "")).lower() in ("true", "1", "yes")
        for eid in m.get("elements", []) or []:
            if eid not in el_ids and not illustrative:
                errors.append(f"{mp.name}: element '{eid}' not in model")
        for rid in m.get("relationships", []) or []:
            if rid not in rel_ids and not illustrative:
                errors.append(f"{mp.name}: relationship '{rid}' not in model")

    print("=== check_consistency ===")
    print(f"model: {len(el_ids)} elements, {len(rel_ids)} relationships; "
          f"{len(manifests)} manifest(s)")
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
