#!/bin/bash
set -u
for p in / /how /add /api/jobs; do
  code=$(curl -s -o /tmp/o -w '%{http_code}' "https://rezq.pages.dev$p")
  echo "$code  $p  $(wc -c < /tmp/o) bytes  $(head -c 60 /tmp/o | tr -d '\n')"
done
