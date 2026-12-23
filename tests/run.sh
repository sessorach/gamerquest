#!/bin/bash
# Runs the whole test suite: the unit tests (node, no browser), then the
# browser tests (Playwright, against a local server on port 8123).
#   tests/run.sh            everything
#   tests/run.sh unit       unit tests only
#   tests/run.sh mayorui    one browser test (or unit test) by name
# Screenshots go to $S (default: a temp folder). Browser tests run two at a
# time; anything that fails is retried once on its own, since most failures
# are a busy machine rather than a real fault.
cd "$(dirname "$0")/.."
export S=${S:-$(mktemp -d)}
curl -s -o /dev/null localhost:8123/ || { (setsid nohup python3 -m http.server 8123 >/dev/null 2>&1 &); sleep 1; }
# A test that stops partway fails, even if every line it got to was ok.
unit() { out=$(node tests/unit/$1.mjs 2>&1); rc=$?; if [ $rc -ne 0 ] || echo "$out" | grep -q "^FAIL"; then echo "FAIL $1"; echo "$out" | grep "^FAIL\|Error: " | head -3; else echo "ok $1"; fi; }
web() { t=$1; timeout 300 node tests/browser/$t.cjs > $S/out_$t.txt 2>&1; rc=$?
  if [ $rc -ne 0 ] || grep -q "^FAIL" $S/out_$t.txt || ! grep -q "ERRORS \[\]\|errs \[\]" $S/out_$t.txt; then echo "FAIL $t"; else echo "ok $t"; fi; }
export -f web
if [ -n "$1" ] && [ "$1" != unit ]; then
  if [ -f tests/unit/$1.mjs ]; then unit $1; else web $1; cat $S/out_$1.txt | grep -v "^ok"; fi; exit; fi
for f in tests/unit/*.mjs; do unit $(basename $f .mjs); done | tee $S/summary.txt
[ "$1" = unit ] && exit
ls tests/browser/*.cjs | xargs -n1 basename | sed 's/\.cjs$//' | xargs -P 2 -I{} bash -c 'web {}' >> $S/summary.txt
for t in $(grep "^FAIL" $S/summary.txt | awk '{print $2}'); do [ -f tests/browser/$t.cjs ] || continue
  r=$(web $t); sed -i "s/^FAIL $t$/$r (retried)/" $S/summary.txt; done
echo "$(grep -c '^ok' $S/summary.txt) passed, $(grep -c '^FAIL' $S/summary.txt) failed"; grep "^FAIL" $S/summary.txt; echo "Output in $S"
