#!/usr/bin/env bash
# Runs every browser test against ../index.html (demo data only).
# Setup once: npm i -D playwright && npx playwright install chromium
set -e
cd "$(dirname "$0")"
fail=0
for t in terms_t.js fixes_1226_t.js cleanup_t.js theme_full_t.js; do
  echo "== $t"; node "$t" || fail=1
done
echo "== imp_ui_t.js (smoke)"; node imp_ui_t.js >/dev/null || fail=1
[ $fail = 0 ] && echo "ALL TEST FILES PASSED" || { echo "SOME TESTS FAILED"; exit 1; }
