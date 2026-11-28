#!/usr/bin/env bash
# OWASP ZAP scan of the built app against the stand-in Shopify and Supertext APIs, with a Shopify
# session token (the second layer of the security audit; CI: .github/workflows/security-scan.yml).
#   npm run build && DATABASE_URL=… bash scripts/zap.sh        # baseline: spider + passive checks
#   npm run build && DATABASE_URL=… bash scripts/zap.sh full   # also the active scan (attacks; local only)
# DATABASE_URL: an empty PostgreSQL database (its demo rows are reset). Needs Docker (image
# ghcr.io/zaproxy/zaproxy:stable, or ZAP_IMAGE). The report goes to zap-report/. Exit code 0: no alerts
# beyond the accepted ones in .zap/rules.tsv; otherwise ZAP's (1: failures, 2: warnings).
set -euo pipefail
cd "$(dirname "$0")/.."
mode=${1:-baseline}
work=$(mktemp -d)
out="$PWD/zap-report"
port=8796
mkdir -p "$out"
chmod 777 "$out"
cleanup() { kill $(jobs -p) 2>/dev/null || true; }
trap cleanup EXIT

ZAP_INFO="$work/info.json" MOVIE_PORT=$port node test/security/zap-app.mjs > "$work/app.log" 2>&1 &
for i in $(seq 1 60); do [ -s "$work/info.json" ] && break; sleep 1; done
[ -s "$work/info.json" ] || { echo "The app didn't start"; cat "$work/app.log"; exit 1; }
url=$(node -p "JSON.parse(require('fs').readFileSync('$work/info.json','utf8')).url")
token=$(node -p "JSON.parse(require('fs').readFileSync('$work/info.json','utf8')).token")
# (A browser user agent: the app turns away bots, curl counts as one.)
code=$(curl -s -o "$work/page.html" -w "%{http_code}" -A "Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0" -H "Authorization: Bearer $token" "$url"); [ "$code" = 200 ] || { echo "The app page answers $code"; head -c 600 "$work/page.html"; cat "$work/app.log"; exit 1; }

# The session token on every request ZAP sends, as App Bridge does inside the admin; no form posts.
zap_options="-config replacer.full_list(0).description=session \
-config replacer.full_list(0).enabled=true \
-config replacer.full_list(0).matchtype=REQ_HEADER \
-config replacer.full_list(0).matchstr=Authorization \
-config replacer.full_list(0).regex=false \
-config replacer.full_list(0).replacement=Bearer\ $token \
-config spider.postForm=false -config spider.processForm=false"

# Alerts the app accepts: .zap/rules.tsv (copied next to the report, where ZAP reads it).
cp .zap/rules.tsv "$out/rules.tsv"
script=zap-baseline.py
[ "$mode" = full ] && script=zap-full-scan.py
status=0
docker run --rm --network host -v "$out:/zap/wrk:rw" -t "${ZAP_IMAGE:-ghcr.io/zaproxy/zaproxy:stable}" \
  "$script" -t "$url" -m 3 -c rules.tsv -r report.html -J report.json -w report.md \
  -z "$zap_options" || status=$?
echo "ZAP finished (exit $status); report in $out"
exit $status
