#!/bin/bash
set -u
GH=$(cat /home/sandbox/.vault/github-token-sv1ffff-9a5db3/password)
RUN=51583343519
AID=$(curl -s -H "Authorization: token $GH" "https://api.github.com/repos/sv1ffff/rezq/actions/runs/$RUN/artifacts" | jq -r '.artifacts[0].id')
echo "artifact=$AID"
curl -sL -H "Authorization: token $GH" "https://api.github.com/repos/sv1ffff/rezq/actions/artifacts/$AID/zip" -o /tmp/pages.zip
rm -rf /tmp/pages-out
mkdir -p /tmp/pages-out
cd /tmp/pages-out || exit 1
unzip -q /tmp/pages.zip
export CLOUDFLARE_API_TOKEN=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
export CLOUDFLARE_ACCOUNT_ID=93bd355a427fed58a6abbe31101db94b
/workspace/tooling/node_modules/.bin/wrangler pages deploy /tmp/pages-out --project-name rezq --branch main --commit-dirty=true 2>&1 | tail -4
sleep 8
for p in / /journal /how /add /job/woocommerce-abaya-store; do
  echo "$(curl -s -o /tmp/o -w '%{http_code}' "https://rezq.pages.dev$p")  $p  $(wc -c < /tmp/o) bytes"
done
