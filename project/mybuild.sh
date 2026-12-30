#!/bin/bash
# local build: same as kit build.sh but drops the kit's duplicate CREAM/INK consts (already declared in base.js)
set -e
extra=$(ls review/*.js 2>/dev/null | grep -v '/body.js$' | grep -v 'shots.mjs' || true)
sed "s/ CREAM = '#FBF6E8', INK = '#3A2A1E',//" ../moon-theia-looks-like-earth-kit/mkit.js > /tmp/mkit1.js
cat ../moon-theia-looks-like-earth-kit/base.js /tmp/mkit1.js $extra review/body.js > src/shots.js
cp src/shots.js review/shots.mjs && node --check review/shots.mjs && echo "BUILD OK ($(wc -l < src/shots.js) lines)"
