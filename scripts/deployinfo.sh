#!/bin/bash
set -u
CFP=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
ACC=93bd355a427fed58a6abbe31101db94b
echo "== latest deployment detail =="
curl -s -H "Authorization: Bearer $CFP" "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq/deployments?per_page=2" \
  | jq -c '.result[0] | {id, url, latest_stage, stages, deployment_trigger, aliases, environment}'
echo "== project canonical =="
curl -s -H "Authorization: Bearer $CFP" "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq" \
  | jq -c '.result | {canonical_deployment: .canonical_deployment.id, prod: .latest_deployment.id, subdomain, domains}'
echo "== deployment files (first 5) =="
curl -s -H "Authorization: Bearer $CFP" "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq/deployments/39f5cb65-b531-4a1a-a2d0-450f7f8689db/history/logs" | head -c 400
