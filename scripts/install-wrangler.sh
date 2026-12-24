#!/bin/bash
set -u
mkdir -p /workspace/tooling
cd /workspace/tooling || exit 1
if [ ! -f package.json ]; then
  printf '{"name":"tooling","private":true,"version":"1.0.0"}\n' > package.json
fi
setsid nohup npm install --no-audit --no-fund --loglevel=error wrangler@3.90.0 > /tmp/npm-wrangler.log 2>&1 < /dev/null &
sleep 3
echo "started wrangler install"
ps -eo pid,args | awk '/^ *[0-9]+ npm install/ {print $1, $2, $3}' | head -3
