#!/usr/bin/env bash
# install.sh — install the visual-vibes skill for personal or project scope.
#
# Usage:
#   ./install.sh                 # personal: ~/.claude/skills/visual-vibes
#   ./install.sh --project DIR   # project:  DIR/.claude/skills/visual-vibes
#   ./install.sh --project .     # project in current directory
#   ./install.sh --force         # overwrite without prompting (backs up first)
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
SRC="$REPO_ROOT/skills/visual-vibes"

SCOPE="personal"
TARGET_BASE="$HOME/.claude"
FORCE=0

while [ $# -gt 0 ]; do
  case "$1" in
    --project) SCOPE="project"; TARGET_BASE="${2:?--project needs a DIR}/.claude"; shift 2 ;;
    --force) FORCE=1; shift ;;
    -h|--help)
      grep '^#' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown arg: $1"; exit 2 ;;
  esac
done

DEST="$TARGET_BASE/skills/visual-vibes"

if [ ! -f "$SRC/SKILL.md" ]; then
  echo "error: source skill not found at $SRC"; exit 1
fi

mkdir -p "$TARGET_BASE/skills"

if [ -e "$DEST" ]; then
  if [ "$FORCE" -eq 1 ]; then
    BACKUP="$DEST.backup.$(date +%Y%m%d%H%M%S)"
    echo "backing up existing skill -> $BACKUP"
    mv "$DEST" "$BACKUP"
  else
    echo "A skill already exists at: $DEST"
    printf "Overwrite? A backup will be made. [y/N] "
    read -r ans
    case "$ans" in
      y|Y)
        BACKUP="$DEST.backup.$(date +%Y%m%d%H%M%S)"
        echo "backing up -> $BACKUP"; mv "$DEST" "$BACKUP" ;;
      *) echo "aborted."; exit 0 ;;
    esac
  fi
fi

cp -R "$SRC" "$DEST"
chmod +x "$DEST"/scripts/*.py "$DEST"/scripts/*.mjs "$DEST"/scripts/*.sh 2>/dev/null || true

echo "installed visual-vibes ($SCOPE) -> $DEST"
echo "verify with: python3 \"$DEST/scripts/doctor.py\""
echo "then invoke:  /visual-vibes full . --renderer auto"
