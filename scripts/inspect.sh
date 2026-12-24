#!/bin/bash
set -u
cd /tmp/pages-out || exit 1
echo "== index.html? =="
ls -la index.html 2>/dev/null || echo "no index.html"
echo "== config.json routes =="
python3 - <<'PY'
import json
cfg = json.load(open('/tmp/pages-out/.vercel/output/config.json')) if False else None
PY
ls -a /tmp/pages-out | head -20
echo "== rsc/routes hints =="
ls /tmp/pages-out | grep -i -E 'index|routes' | head
echo "== find page files =="
find /tmp/pages-out -maxdepth 2 -name '*.html' | head -10
