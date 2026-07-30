#!/usr/bin/env python3
"""validate_model.py — validate a canonical architecture model.

Validates against the JSON Schema (if `jsonschema` is installed) and always runs
semantic checks: unique IDs, valid references, evidence existence, allowed
confidence values. Prints a grounding coverage summary.

Usage:
  python3 validate_model.py MODEL.json [--schema SCHEMA.json] [--strict]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

CONFIDENCE = {"verified", "corroborated", "inferred", "proposed", "unknown"}
HERE = Path(__file__).resolve().parent
DEFAULT_SCHEMA = HERE.parent / "assets" / "architecture-model.schema.json"


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def schema_validate(model, schema_path, errors):
    try:
        import jsonschema  # type: ignore
    except ImportError:
        return "skipped (jsonschema not installed)"
    try:
        schema = load(schema_path)
        jsonschema.validate(model, schema)
        return "passed"
    except FileNotFoundError:
        return "skipped (schema not found)"
    except Exception as e:  # jsonschema.ValidationError etc.
        errors.append(f"schema: {getattr(e, 'message', str(e))}")
        return "failed"


def semantic_checks(model, errors, warnings):
    elements = model.get("elements", []) or []
    rels = model.get("relationships", []) or []
    evid = model.get("evidence", []) or model.get("evidenceLedger", []) or []
    deployment = model.get("deployment", {}) or {}

    el_ids, ev_ids = set(), set()

    def check_unique(items, key, label):
        seen = set()
        for it in items:
            i = it.get(key)
            if i is None:
                errors.append(f"{label}: entry missing '{key}'")
                continue
            if i in seen:
                errors.append(f"{label}: duplicate id '{i}'")
            seen.add(i)
        return seen

    el_ids = check_unique(elements, "id", "elements")
    ev_ids = check_unique(evid, "id", "evidence")
    check_unique(rels, "id", "relationships")

    for e in elements:
        c = e.get("confidence")
        if c is not None and c not in CONFIDENCE:
            errors.append(f"element {e.get('id')}: bad confidence '{c}'")
        pb = e.get("parentBoundary")
        if pb and pb not in el_ids:
            errors.append(f"element {e.get('id')}: parentBoundary '{pb}' not found")
        for ei in e.get("evidenceIds", []) or []:
            if ev_ids and ei not in ev_ids:
                warnings.append(f"element {e.get('id')}: evidence '{ei}' not in ledger")

    for r in rels:
        for endkey in ("sourceId", "destId"):
            end = r.get(endkey)
            if end not in el_ids:
                errors.append(f"relationship {r.get('id')}: {endkey} '{end}' not an element")
        c = r.get("confidence")
        if c is not None and c not in CONFIDENCE:
            errors.append(f"relationship {r.get('id')}: bad confidence '{c}'")
        for ei in r.get("evidenceIds", []) or []:
            if ev_ids and ei not in ev_ids:
                warnings.append(f"relationship {r.get('id')}: evidence '{ei}' not in ledger")

    # deployment mappings must reference existing elements
    for env in deployment.get("environments", []) or []:
        for m in env.get("mappings", []) or []:
            eid = m.get("elementId")
            if eid and eid not in el_ids:
                errors.append(f"deployment '{env.get('name')}': mapping to unknown element '{eid}'")

    # grounding coverage
    def cov(items):
        if not items:
            return 0.0
        grounded = sum(1 for it in items
                       if (it.get("evidenceIds") or it.get("confidence") in
                           {"verified", "corroborated", "proposed"}))
        return round(100.0 * grounded / len(items), 1)

    return {
        "elements": len(elements),
        "relationships": len(rels),
        "evidence_entries": len(evid),
        "element_grounding_pct": cov(elements),
        "relationship_grounding_pct": cov(rels),
        "unknowns": len(model.get("unknowns", []) or []),
    }


def main():
    ap = argparse.ArgumentParser(description="Validate a canonical architecture model.")
    ap.add_argument("model", help="Path to model JSON.")
    ap.add_argument("--schema", default=str(DEFAULT_SCHEMA))
    ap.add_argument("--strict", action="store_true", help="Treat warnings as errors.")
    args = ap.parse_args()

    try:
        model = load(args.model)
    except FileNotFoundError:
        print(f"error: model not found: {args.model}", file=sys.stderr)
        return 2
    except json.JSONDecodeError as e:
        print(f"error: invalid JSON: {e}", file=sys.stderr)
        return 2

    errors, warnings = [], []
    schema_status = schema_validate(model, args.schema, errors)
    summary = semantic_checks(model, errors, warnings)

    print("=== validate_model ===")
    print(f"schema validation: {schema_status}")
    print(f"grounding: elements {summary['element_grounding_pct']}% | "
          f"relationships {summary['relationship_grounding_pct']}% | "
          f"unknowns {summary['unknowns']}")
    print(f"counts: {summary['elements']} elements, {summary['relationships']} "
          f"relationships, {summary['evidence_entries']} evidence")
    for w in warnings:
        print(f"  WARN: {w}")
    for e in errors:
        print(f"  ERROR: {e}")

    if errors or (args.strict and warnings):
        print("RESULT: FAIL")
        return 1
    print("RESULT: PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
