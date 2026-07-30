#!/usr/bin/env bash
# run_tests.sh — run all visual-vibes tests + fixture validations.
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
SCRIPTS="$ROOT/skills/visual-vibes/scripts"
FIX="$HERE/fixtures"
PY="${PYTHON:-python3}"

pass=0; fail=0; skip=0
section() { echo; echo "=================================================="; echo "$1"; echo "=================================================="; }
mark() { if [ "$1" -eq 0 ]; then echo "  ==> OK"; pass=$((pass+1)); else echo "  ==> FAILED"; fail=$((fail+1)); fi; }

section "Python unit tests"
for t in test_model_validation.py test_drawio_validation.py test_consistency_and_links.py; do
  echo "-- $t"
  "$PY" "$HERE/$t"; mark $?
done

section "Mermaid validation (fixtures)"
if command -v node >/dev/null 2>&1; then
  echo "-- valid fixtures should pass"
  node "$SCRIPTS/validate_mermaid.mjs" "$FIX/mermaid/valid-containers.mmd" "$FIX/mermaid/valid-sequence.mmd"; mark $?
  echo "-- broken fixture should fail"
  node "$SCRIPTS/validate_mermaid.mjs" "$FIX/mermaid/broken.mmd"
  if [ $? -ne 0 ]; then echo "  ==> OK (correctly failed)"; pass=$((pass+1)); else echo "  ==> FAILED (should have failed)"; fail=$((fail+1)); fi
else
  echo "  node not available -> SKIP"; skip=$((skip+1))
fi

section "Mermaid render (fixtures)"
if command -v mmdc >/dev/null 2>&1; then
  OUT="$(mktemp -d)"
  bash "$SCRIPTS/render_mermaid.sh" "$FIX/mermaid" "$OUT" 2>/dev/null
  # render_mermaid returns 1 if any fail; broken.mmd is expected to fail, so we
  # render only the valid ones into a clean dir for a clean pass check.
  VALIDDIR="$(mktemp -d)"; cp "$FIX/mermaid/valid-"*.mmd "$VALIDDIR/"
  bash "$SCRIPTS/render_mermaid.sh" "$VALIDDIR" "$OUT"; mark $?
  echo "  rendered files:"; ls -1 "$OUT" | sed 's/^/    /'
  rm -rf "$OUT" "$VALIDDIR"
else
  echo "  mmdc not available -> SKIP (install: npm i -g @mermaid-js/mermaid-cli)"; skip=$((skip+1))
fi

section "Model validation on fixture repos (smoke)"
"$PY" "$SCRIPTS/repo_inventory.py" "$FIX/microservices" >/dev/null; mark $?

section "React canvas scaffold (smoke)"
CANVAS_OUT="$(mktemp -d)"
"$PY" "$SCRIPTS/scaffold_react_canvas.py" --model "$FIX/models/valid-model.json" \
  --out "$CANVAS_OUT/docs/architecture/react-canvas" --with-pages "$CANVAS_OUT" \
  --force --json >/dev/null; mark $?
echo "-- scaffolded model.json + app files present"
[ -f "$CANVAS_OUT/docs/architecture/react-canvas/public/model.json" ] && \
  [ -f "$CANVAS_OUT/docs/architecture/react-canvas/src/App.tsx" ] && \
  [ -f "$CANVAS_OUT/.github/workflows/deploy-canvas.yml" ]; mark $?
echo "-- no build artifacts leaked into scaffold"
if [ ! -d "$CANVAS_OUT/docs/architecture/react-canvas/node_modules" ] && \
   [ ! -d "$CANVAS_OUT/docs/architecture/react-canvas/dist" ]; then
  echo "  ==> OK"; pass=$((pass+1))
else
  echo "  ==> FAILED (node_modules/dist should not be copied)"; fail=$((fail+1))
fi
rm -rf "$CANVAS_OUT"

section "Doctor"
"$PY" "$SCRIPTS/doctor.py" >/dev/null; mark $?

section "SUMMARY"
echo "  PASS: $pass   FAIL: $fail   SKIP: $skip"
[ "$fail" -eq 0 ] && { echo "  ALL GREEN"; exit 0; } || { echo "  SOME FAILURES"; exit 1; }
