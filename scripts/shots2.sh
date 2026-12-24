#!/bin/bash
set -u
google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --virtual-time-budget=8000 \
  --window-size=1440,2400 --screenshot=/downloads/rezq-desktop2.png https://rezq.pages.dev/ >/dev/null 2>&1
echo "desktop2: $(ls -la /downloads/rezq-desktop2.png 2>/dev/null | awk '{print $5}')"
echo "== scores from page =="
curl -s https://rezq.pages.dev/ > /tmp/home.html
python3 - <<'PY'
import re
html = open('/tmp/home.html', encoding='utf8').read()
scores = re.findall(r'score score--\w+">([^<]+)<', html)
print('scores:', scores[:12])
m = re.search(r'data-count="(\d+)" data-suffix="٪"', html)
print('topScore:', m.group(1) if m else None)
m2 = re.search(r'data-count="(\d+)">', html)
print('first count:', m2.group(1) if m2 else None)
PY
