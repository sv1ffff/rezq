#!/bin/bash
set -u
CFP=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
ACC=93bd355a427fed58a6abbe31101db94b

echo "== headers / =="
curl -s -i https://c5507ce7.rezq.pages.dev/ | head -20

echo "== headers /how =="
curl -s -o /dev/null -w "%{http_code}\n" https://c5507ce7.rezq.pages.dev/how

echo "== deployment config =="
curl -s -H "Authorization: Bearer $CFP" "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq/deployments?per_page=3" \
  | jq -c '.result[] | {id, url, created_on, cfg: (.deployment_trigger // {}), env: (.env_vars // {}), latest: (.latest_stage|{name,status})}'

echo "== project config =="
curl -s -H "Authorization: Bearer $CFP" "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq" \
  | jq -c '.result.deployment_configs.production | {compatibility_date, compatibility_flags, d1: (.d1_databases|keys), kv: (.kv_namespaces|keys)}'
