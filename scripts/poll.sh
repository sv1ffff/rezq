#!/bin/bash
set -u
sleep "${1:-60}"
echo "== bins =="
ls /workspace/tooling/node_modules/.bin 2>/dev/null | tr '\n' ' '
echo
echo "== log =="
tail -3 /tmp/npm-wrangler.log 2>/dev/null
echo "== npm procs =="
ps -eo pid,args | grep -c "npm inst"
