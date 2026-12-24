#!/bin/bash
set -u
BASE=https://rezq.pages.dev
for p in / /how /add /job/woocommerce-abaya-store /favicon.ico /_next/static/chunks/webpack.js /nope-404; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE$p")
  echo "$code  $p"
done
echo "== first static file in build =="
ls /tmp/pages-out/_next/static | head -3
echo "== routes =="
cat /tmp/pages-out/_routes.json
echo
echo "== headers file =="
cat /tmp/pages-out/_headers 2>/dev/null | head -20
