#!/bin/bash
set -u
echo "== custom domain =="
CFP=$(cat /home/sandbox/.vault/cloudflare-pages-token-saiff-cyou-deploys-fb46ad/password)
ACC=93bd355a427fed58a6abbe31101db94b
curl -s -H "Authorization: Bearer $CFP" "https://api.cloudflare.com/client/v4/accounts/$ACC/pages/projects/rezq/domains" | jq -c '.result[] | {name, status}'
echo "== domain response =="
curl -s -o /tmp/dom.html -w "status=%{http_code} size=%{size_download}\n" https://rezq.saiff.cyou/

echo "== content checks =="
curl -s https://rezq.pages.dev/ > /tmp/home.html
for needle in "رِزق" "جرنال طلبات الفريلانس" "متجر ووكومرس" "عرض جاهز" "توافق" "ملف البداية"; do
  printf '%s: %s\n' "$needle" "$(grep -c "$needle" /tmp/home.html)"
done

echo "== screenshots =="
mkdir -p /downloads
google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1440,2600 \
  --screenshot=/downloads/rezq-desktop.png https://rezq.pages.dev/ >/dev/null 2>&1
echo "desktop: $(ls -la /downloads/rezq-desktop.png 2>/dev/null | awk '{print $5}') bytes"
google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=430,2000 \
  --screenshot=/downloads/rezq-mobile.png https://rezq.pages.dev/ >/dev/null 2>&1
echo "mobile: $(ls -la /downloads/rezq-mobile.png 2>/dev/null | awk '{print $5}') bytes"
