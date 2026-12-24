#!/bin/bash
set -u
echo "== / body =="
curl -s https://rezq.pages.dev/ | head -c 400
echo
echo "== / headers =="
curl -s -o /dev/null -D - https://rezq.pages.dev/ | head -12
echo "== /job body snippet =="
curl -s https://rezq.pages.dev/job/woocommerce-abaya-store | grep -o 'متجر ووكومرس[^<]*' | head -3
