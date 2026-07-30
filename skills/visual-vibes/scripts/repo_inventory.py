#!/usr/bin/env python3
"""repo_inventory.py — fast, bounded inventory of a repository.

Prefers git-tracked files; falls back to a filtered filesystem walk. Classifies
files (manifests, docs, APIs, schemas, IaC, CI/CD) and guesses service roots.
Outputs structured JSON to stdout.

Usage:
  python3 repo_inventory.py [ROOT] [--max-files N] [--json]
  python3 repo_inventory.py --help
"""
from __future__ import annotations
import argparse, json, os, subprocess, sys
from pathlib import Path

SKIP_DIRS = {".git", "node_modules", "dist", "build", "out", "vendor", ".venv",
             "venv", "target", ".next", ".nuxt", "__pycache__", ".idea", ".vscode",
             "coverage", ".terraform", ".gradle", "bin", "obj"}
BINARY_EXT = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".pdf", ".zip",
              ".gz", ".tar", ".jar", ".class", ".woff", ".woff2", ".ttf", ".mp4",
              ".mp3", ".lock"}

MANIFESTS = {"package.json", "pyproject.toml", "setup.py", "requirements.txt",
             "go.mod", "pom.xml", "build.gradle", "cargo.toml", "gemfile",
             "composer.json", "pubspec.yaml"}
IAC_HINTS = {".tf", ".tfvars"}
IAC_FILES = {"dockerfile", "docker-compose.yml", "docker-compose.yaml",
             "template.yaml", "template.yml", "serverless.yml", "serverless.yaml"}
CI_DIRS = {".github", ".gitlab-ci.yml", ".circleci", "azure-pipelines.yml"}
API_HINTS = {"openapi", "swagger"}
API_EXT = {".proto", ".graphql", ".gql"}
SCHEMA_HINTS = {"schema.sql", "migration", "migrations"}
DOC_EXT = {".md", ".mdx", ".rst", ".adoc"}


def git_files(root: Path):
    try:
        out = subprocess.run(["git", "-C", str(root), "ls-files"],
                             capture_output=True, text=True, timeout=30)
        if out.returncode == 0 and out.stdout.strip():
            return [root / line for line in out.stdout.splitlines() if line.strip()]
    except Exception:
        pass
    return None


def walk_files(root: Path, max_files: int):
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")
                       or d in CI_DIRS]
        for fn in filenames:
            p = Path(dirpath) / fn
            if p.suffix.lower() in BINARY_EXT:
                continue
            files.append(p)
            if len(files) >= max_files:
                return files
    return files


def classify(files, root: Path):
    buckets = {k: [] for k in
               ("manifests", "iac", "cicd", "apis", "schemas", "docs", "config", "other")}
    service_roots = set()
    for p in files:
        try:
            rel = p.relative_to(root).as_posix()
        except ValueError:
            rel = p.name
        name = p.name.lower()
        ext = p.suffix.lower()
        if name in MANIFESTS:
            buckets["manifests"].append(rel)
            service_roots.add(p.parent.relative_to(root).as_posix() or ".")
        elif ext in IAC_HINTS or name in IAC_FILES:
            buckets["iac"].append(rel)
        elif any(seg in rel.lower() for seg in CI_DIRS) or "workflows" in rel.lower():
            buckets["cicd"].append(rel)
        elif ext in API_EXT or any(h in name for h in API_HINTS):
            buckets["apis"].append(rel)
        elif any(h in rel.lower() for h in SCHEMA_HINTS):
            buckets["schemas"].append(rel)
        elif ext in DOC_EXT:
            buckets["docs"].append(rel)
        elif ext in {".yml", ".yaml", ".toml", ".ini", ".env", ".conf"}:
            buckets["config"].append(rel)
        else:
            buckets["other"].append(rel)
    return buckets, sorted(service_roots)


def repo_meta(root: Path):
    def g(args, default=""):
        try:
            r = subprocess.run(["git", "-C", str(root)] + args,
                               capture_output=True, text=True, timeout=15)
            return r.stdout.strip() if r.returncode == 0 else default
        except Exception:
            return default
    dirty = bool(g(["status", "--porcelain"]))
    return {
        "root": str(root),
        "name": root.name,
        "branch": g(["branch", "--show-current"], "unknown"),
        "commit": g(["rev-parse", "HEAD"], "unknown"),
        "dirty": dirty,
        "is_git": (root / ".git").exists() or g(["rev-parse", "--git-dir"]) != "",
    }


def main():
    ap = argparse.ArgumentParser(description="Bounded repository inventory.")
    ap.add_argument("root", nargs="?", default=".", help="Repository root (default: .)")
    ap.add_argument("--max-files", type=int, default=20000, help="Cap files scanned.")
    args = ap.parse_args()

    root = Path(args.root).expanduser().resolve()
    if not root.exists():
        print(f"error: path not found: {root}", file=sys.stderr)
        return 2

    files = git_files(root)
    source = "git"
    if files is None:
        files = walk_files(root, args.max_files)
        source = "walk"
    files = files[: args.max_files]

    buckets, service_roots = classify(files, root)
    result = {
        "meta": repo_meta(root),
        "inventory_source": source,
        "file_count": len(files),
        "buckets": {k: sorted(v) for k, v in buckets.items()},
        "bucket_counts": {k: len(v) for k, v in buckets.items()},
        "likely_service_roots": service_roots,
    }
    json.dump(result, sys.stdout, indent=2)
    print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
