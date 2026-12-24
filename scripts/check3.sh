#!/bin/bash
set -u
echo "== /?x=1 =="
curl -s -o /tmp/a -w '%{http_code} %{size_download}\n' "https://rezq.pages.dev/?x=1"
head -c 80 /tmp/a; echo
echo "== /journal (should 404) =="
curl -s -o /dev/null -w '%{http_code}\n' "https://rezq.pages.dev/journal"
