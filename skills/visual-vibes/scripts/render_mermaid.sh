#!/usr/bin/env bash
# render_mermaid.sh — render all .mmd sources in a directory to SVG using mmdc.
#
# Usage:
#   render_mermaid.sh <src-dir> <out-dir> [config.json]
#
# Fails clearly if mmdc is unavailable or any render fails.
set -euo pipefail

usage() { echo "usage: $0 <src-dir> <out-dir> [mermaid-config.json]"; exit 2; }
[ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ] && usage
[ $# -ge 2 ] || usage

SRC="$1"; OUT="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"
CONFIG="${3:-$HERE/../assets/mermaid-config.json}"

if ! command -v mmdc >/dev/null 2>&1; then
  echo "render_mermaid: mmdc not found. Install with: npm install -g @mermaid-js/mermaid-cli"
  echo "RESULT: SKIPPED (renderer unavailable)"
  exit 3
fi

[ -d "$SRC" ] || { echo "error: src dir not found: $SRC"; exit 2; }
mkdir -p "$OUT"

echo "=== render_mermaid ==="
count=0; failed=0
# find handles paths with spaces via -print0
while IFS= read -r -d '' f; do
  base="$(basename "$f" .mmd)"
  target="$OUT/$base.svg"
  cfg_arg=()
  [ -f "$CONFIG" ] && cfg_arg=(-c "$CONFIG")
  if mmdc -i "$f" -o "$target" "${cfg_arg[@]}" >/dev/null 2>&1; then
    echo "  OK   $f -> $target"
    count=$((count+1))
  else
    echo "  FAIL $f"
    failed=$((failed+1))
  fi
done < <(find "$SRC" -type f -name '*.mmd' -print0)

if [ "$failed" -ne 0 ]; then
  echo "RESULT: FAIL ($count ok, $failed failed)"
  exit 1
fi
echo "RESULT: PASS ($count rendered)"
