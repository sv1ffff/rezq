#!/bin/bash
set -u
export CLOUDFLARE_API_TOKEN=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
export CLOUDFLARE_ACCOUNT_ID=93bd355a427fed58a6abbe31101db94b
cd /workspace/rezq || exit 1
/workspace/tooling/node_modules/.bin/wrangler pages deploy /tmp/pages-out --project-name rezq --branch main --commit-dirty=true 2>&1 | tail -12
echo "== test =="
sleep 10
for p in / /how /job/woocommerce-abaya-store; do
  echo "$(curl -s -o /tmp/out.html -w '%{http_code}' "https://rezq.pages.dev$p")  $p  $(wc -c < /tmp/out.html) bytes"
done
