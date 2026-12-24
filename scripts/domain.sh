#!/bin/bash
set -u
CFP=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
ACC=93bd355a427fed58a6abbe31101db94b
ZONE=db276912a608dc85e1f48073df0045ec

echo "== site =="
curl -s -o /tmp/home.html -w "status=%{http_code} size=%{size_download}\n" https://rezq.pages.dev/
grep -c 'جرنال طلبات الفريلانس' /tmp/home.html

echo "== dns =="
curl -s -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE/dns_records" \
  -H "Authorization: Bearer $CFP" -H "Content-Type: application/json" \
  --data '{"type":"CNAME","name":"rezq","content":"rezq.pages.dev","proxied":true,"ttl":1}' \
  | jq -c '{success, errors, name: .result.name, content: .result.content}'

echo "== pages domain =="
curl -s -X POST "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq/domains" \
  -H "Authorization: Bearer $CFP" -H "Content-Type: application/json" \
  --data '{"name":"rezq.saiff.cyou"}' \
  | jq -c '{success, errors, name: .result.name, status: .result.status}'
