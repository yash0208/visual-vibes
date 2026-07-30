#!/usr/bin/env python3
"""scaffold_react_canvas.py — emit the interactive React Flow canvas.

Copies the bundled Vite + React + TypeScript template into the target repo and
wires in the repo's canonical architecture model. The canvas is a *view* of the
model: this script never mutates the model, it only copies files and writes
public/model.json.

Usage:
  python3 scaffold_react_canvas.py --model PATH_TO_model.json [options]

Options:
  --model PATH       Canonical architecture-model.json to render (required).
  --out DIR          Target dir (default: docs/architecture/react-canvas).
  --keep-app         Do NOT overwrite existing src/ app code; only refresh
                     public/model.json. Use on re-runs to keep local tweaks.
  --force            Overwrite the target dir even if it already exists.
  --with-pages REPO  Also install the GitHub Pages deploy workflow into
                     REPO/.github/workflows/deploy-canvas.yml (REPO = repo root).
  --json             Emit a machine-readable summary to stdout.

Exit codes: 0 ok, 2 bad usage / missing inputs.
"""
from __future__ import annotations
import argparse, json, shutil, sys
from pathlib import Path

# Template lives next to this script: scripts/../assets/react-canvas-template
TEMPLATE = (Path(__file__).resolve().parent.parent / "assets" / "react-canvas-template")
WORKFLOW = (Path(__file__).resolve().parent.parent / "assets" / "deploy-canvas.workflow.yml")

# App source files that a re-run WITH --keep-app must not clobber.
APP_GLOBS = ["index.html", "package.json", "vite.config.ts", "tsconfig.json",
             "tsconfig.node.json", ".gitignore", "src"]

SKIP_NAMES = {"node_modules", "dist", ".tmp"}


def _ignore(_dir: str, names: list[str]) -> set[str]:
    return {n for n in names if n in SKIP_NAMES or n.endswith(".tsbuildinfo")}


def die(msg: str, code: int = 2) -> None:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(code)


def main() -> int:
    ap = argparse.ArgumentParser(description="Scaffold the React Flow canvas.")
    ap.add_argument("--model", required=True, help="Path to architecture-model.json")
    ap.add_argument("--out", default="docs/architecture/react-canvas")
    ap.add_argument("--keep-app", action="store_true")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--with-pages", metavar="REPO",
                    help="Repo root to install .github/workflows/deploy-canvas.yml into")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    if not TEMPLATE.is_dir():
        die(f"template not found at {TEMPLATE}")

    model_path = Path(args.model)
    if not model_path.is_file():
        die(f"model not found: {model_path}")
    try:
        model = json.loads(model_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        die(f"model is not valid JSON: {e}")
    if not isinstance(model, dict) or "elements" not in model:
        die("model has no 'elements' — is this a canonical architecture-model.json?")

    out = Path(args.out)
    wrote_app = False

    if args.keep_app and out.exists():
        # Only refresh the data file; leave app code alone.
        pass
    else:
        if out.exists():
            if not args.force:
                die(f"{out} already exists (use --force to overwrite or "
                    f"--keep-app to only refresh model.json)")
            # Preserve node_modules to avoid a slow reinstall on re-scaffold.
            for child in out.iterdir():
                if child.name in SKIP_NAMES:
                    continue
                if child.is_dir():
                    shutil.rmtree(child)
                else:
                    child.unlink()
            for item in TEMPLATE.iterdir():
                if item.name in SKIP_NAMES:
                    continue
                dest = out / item.name
                if item.is_dir():
                    shutil.copytree(item, dest, ignore=_ignore, dirs_exist_ok=True)
                else:
                    shutil.copy2(item, dest)
        else:
            shutil.copytree(TEMPLATE, out, ignore=_ignore)
        wrote_app = True

    # Always (re)write the data file the app fetches at runtime.
    public = out / "public"
    public.mkdir(parents=True, exist_ok=True)
    model_out = public / "model.json"
    model_out.write_text(json.dumps(model, indent=2) + "\n", encoding="utf-8")

    workflow_out = None
    if args.with_pages:
        if not WORKFLOW.is_file():
            die(f"workflow template not found at {WORKFLOW}")
        wf_dir = Path(args.with_pages) / ".github" / "workflows"
        wf_dir.mkdir(parents=True, exist_ok=True)
        workflow_out = wf_dir / "deploy-canvas.yml"
        shutil.copy2(WORKFLOW, workflow_out)

    summary = {
        "out": str(out),
        "model": str(model_out),
        "elements": len(model.get("elements", [])),
        "relationships": len(model.get("relationships", [])),
        "scenarios": len(model.get("scenarios", [])),
        "wroteApp": wrote_app,
        "keptApp": args.keep_app,
        "workflow": str(workflow_out) if workflow_out else None,
    }

    if args.json:
        print(json.dumps(summary, indent=2))
    else:
        print(f"Scaffolded React canvas → {out}")
        print(f"  model.json: {summary['elements']} elements, "
              f"{summary['relationships']} relationships, "
              f"{summary['scenarios']} scenarios")
        if wrote_app:
            print("  app code: written")
        else:
            print("  app code: kept (only model.json refreshed)")
        if workflow_out:
            print(f"  pages workflow: {workflow_out}")
            print("  → enable once: repo Settings → Pages → Source: GitHub Actions")
        print("\nNext:")
        print(f"  cd {out} && npm install && npm run dev   # http://localhost:5178")
        print(f"  npm run build                            # -> dist/ (deployable)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
