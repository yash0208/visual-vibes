#!/usr/bin/env bash
# uninstall.sh — remove the visual-vibes skill.
#
# Usage:
#   ./uninstall.sh                # remove personal ~/.claude/skills/visual-vibes
#   ./uninstall.sh --project DIR  # remove DIR/.claude/skills/visual-vibes
set -euo pipefail

TARGET_BASE="$HOME/.claude"
while [ $# -gt 0 ]; do
  case "$1" in
    --project) TARGET_BASE="${2:?--project needs a DIR}/.claude"; shift 2 ;;
    -h|--help) grep '^#' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown arg: $1"; exit 2 ;;
  esac
done

DEST="$TARGET_BASE/skills/visual-vibes"
if [ ! -e "$DEST" ]; then
  echo "nothing to remove at $DEST"; exit 0
fi
printf "Remove %s ? [y/N] " "$DEST"
read -r ans
case "$ans" in
  y|Y) rm -rf "$DEST"; echo "removed $DEST" ;;
  *) echo "aborted." ;;
esac
