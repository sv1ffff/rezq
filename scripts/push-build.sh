#!/bin/bash
set -u
GH=$(cat /home/sandbox/.vault/github-token-sv1ffff-9a5db3/password)
cd /workspace/rezq || exit 1
git push "https://x-access-token:${GH}@github.com/sv1ffff/rezq.git" main 2>&1 | tail -2
for i in $(seq 1 20); do
  sleep 12
  status=$(curl -s -H "Authorization: token $GH" "https://api.github.com/repos/sv1ffff/rezq/actions/runs?per_page=1" | jq -r '.workflow_runs[0] | "\(.id) \(.status) \(.conclusion)"')
  echo "poll $i: $status"
  case "$status" in
    *"completed success"*) break ;;
    *"completed failure"*) echo "BUILD FAILED"; break ;;
  esac
done
