#!/usr/bin/env python3
"""doctor.py — report available renderer capabilities and dependencies.

Reports what's installed as facts. Unavailable optional capabilities are shown as
warnings, never fabricated as success.

Usage:
  python3 doctor.py [--json]
"""
from __future__ import annotations
import argparse, json, shutil, subprocess, sys


def which_version(cmd, version_args=("--version",)):
    path = shutil.which(cmd)
    if not path:
        return {"available": False}
    ver = ""
    try:
        r = subprocess.run([cmd, *version_args], capture_output=True, text=True, timeout=15)
        ver = (r.stdout or r.stderr).strip().splitlines()[0] if (r.stdout or r.stderr) else ""
    except Exception:
        pass
    return {"available": True, "path": path, "version": ver}


def python_pkg(name):
    try:
        __import__(name)
        return {"available": True}
    except ImportError:
        return {"available": False}


def main():
    ap = argparse.ArgumentParser(description="Report visual-vibes tooling capabilities.")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    report = {
        "python": {"available": True, "version": sys.version.split()[0]},
        "git": which_version("git"),
        "ripgrep": which_version("rg"),
        "node": which_version("node"),
        "npm": which_version("npm"),
        "mmdc_mermaid_cli": which_version("mmdc"),
        "drawio_desktop": {"available": bool(shutil.which("drawio"))},
        "structurizr_cli": {"available": bool(shutil.which("structurizr")
                                             or shutil.which("structurizr-cli"))},
        "py_jsonschema": python_pkg("jsonschema"),
        "py_yaml": python_pkg("yaml"),
    }

    # Capability summary
    caps = {
        "mermaid_render": report["mmdc_mermaid_cli"]["available"],
        "mermaid_parse_validate": report["node"]["available"],
        "model_schema_validation": report["py_jsonschema"]["available"],
        "drawio_local_render": report["drawio_desktop"]["available"],
        "structurizr_views": report["structurizr_cli"]["available"],
    }
    report["capabilities"] = caps
    report["notes"] = []
    if not caps["mermaid_render"]:
        report["notes"].append("mmdc missing: `npm install -g @mermaid-js/mermaid-cli` to render Mermaid to SVG.")
    if not caps["model_schema_validation"]:
        report["notes"].append("jsonschema missing: `pip install jsonschema` for full model schema validation (semantic checks still run).")
    if not caps["drawio_local_render"]:
        report["notes"].append("draw.io not detected: install draw.io Desktop or configure the draw.io MCP/plugin for polished/editable diagrams and official icons.")

    if args.json:
        json.dump(report, sys.stdout, indent=2)
        print()
        return 0

    print("=== visual-vibes doctor ===")
    for k, v in report.items():
        if k in ("capabilities", "notes"):
            continue
        status = "yes" if v.get("available") else "no"
        ver = f" ({v['version']})" if v.get("version") else ""
        print(f"  {k:24} {status}{ver}")
    print("  --- capabilities ---")
    for k, v in caps.items():
        print(f"  {k:24} {'yes' if v else 'no'}")
    if report["notes"]:
        print("  --- notes ---")
        for n in report["notes"]:
            print(f"  * {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
