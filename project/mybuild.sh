#!/bin/bash
# local build: same as kit build.sh but drops the duplicate CREAM/INK declaration of mkit.js (base.js already declares them)
set -e
K=../moon-theia-looks-like-earth-kit
extra=$(ls review/*.js 2>/dev/null | grep -v '/body.js$' || true)
{ cat $K/base.js; sed "s/CREAM = '#FBF6E8', INK = '#3A2A1E', //" $K/mkit.js; for f in $extra; do cat $f; done; cat review/body.js; } > src/shots.js
cp src/shots.js review/shots.mjs && node --check review/shots.mjs && echo "BUILD OK ($(wc -l < src/shots.js) lines)"
