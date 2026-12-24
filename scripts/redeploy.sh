#!/bin/bash
set -u
CFP=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
ACC=93bd355a427fed58a6abbe31101db94b

echo "== patch flags =="
curl -s -X PATCH "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq" \
  -H "Authorization: Bearer $CFP" -H "Content-Type: application/json" \
  --data '{"deployment_configs":{"production":{"compatibility_date":"2024-11-01","compatibility_flags":["nodejs_compat","nodejs_als"],"d1_databases":{"DB":{"id":"cd06eddf-8416-4e83-ab8a-8eb646e5a002"}},"kv_namespaces":{"CACHE":{"namespace_id":"d0a8a63da8124fdab6a5cf87d06175b1"}}}}}' \
  | jq -c '{success, errors, flags: .result.deployment_configs.production.compatibility_flags}'

echo "== redeploy =="
cd /workspace/rezq || exit 1
export CF_TOKEN="$CFP" CF_ACCOUNT="$ACC" CF_PROJECT=rezq
python3 scripts/deploy_pages.py /tmp/pages-out

echo "== wait + test =="
sleep 12
curl -s -o /tmp/home.html -w "status=%{http_code} size=%{size_download}\n" https://rezq.pages.dev/
grep -c "جرنال" /tmp/home.html || true
