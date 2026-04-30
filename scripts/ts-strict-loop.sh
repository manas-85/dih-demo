#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# ts-strict-loop.sh — Iteratively run the TS strict fixer until clean or stuck
#
# Usage:
#   bash scripts/ts-strict-loop.sh            # run up to 5 iterations
#   bash scripts/ts-strict-loop.sh 10         # run up to 10 iterations
# ─────────────────────────────────────────────────────────────────────────────

MAX_ITERATIONS="${1:-5}"
ITERATION=0
PREV_ERROR_COUNT=999999

echo "═══════════════════════════════════════════════════════════════"
echo " TypeScript Strict Mode — Iterative Fix Loop"
echo " Max iterations: $MAX_ITERATIONS"
echo "═══════════════════════════════════════════════════════════════"

while [ "$ITERATION" -lt "$MAX_ITERATIONS" ]; do
  ITERATION=$((ITERATION + 1))
  echo ""
  echo "──────────── Iteration $ITERATION / $MAX_ITERATIONS ────────────"

  # Run the fixer
  node scripts/ts-strict-fix.mjs

  # Count remaining errors
  ERROR_COUNT=$(npx tsc --noEmit 2>&1 | grep -c "error TS" || true)

  echo ""
  echo "Remaining errors after iteration $ITERATION: $ERROR_COUNT"

  # Check for success
  if [ "$ERROR_COUNT" -eq 0 ]; then
    echo ""
    echo "✅ Zero errors! Build is fully compliant."
    exit 0
  fi

  # Check if we're stuck (no progress)
  if [ "$ERROR_COUNT" -ge "$PREV_ERROR_COUNT" ]; then
    echo ""
    echo "⚠️  No progress made this iteration ($ERROR_COUNT >= $PREV_ERROR_COUNT)."
    echo "    Remaining errors need manual attention."
    echo "    See ts-errors-remaining.json for details."
    exit 1
  fi

  PREV_ERROR_COUNT=$ERROR_COUNT
done

echo ""
echo "⚠️  Reached max iterations ($MAX_ITERATIONS). $PREV_ERROR_COUNT errors remain."
echo "    See ts-errors-remaining.json for details."
exit 1
