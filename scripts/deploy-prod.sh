#!/usr/bin/env bash
# scripts/deploy-prod.sh — .env.production.local 同期 + vercel deploy --prod
#
# 流れ:
#   1. .env.production.local の live キーを Vercel production env に同期
#   2. vercel deploy --prod (Vercel が production env を pull して bundle)
#
# 注意: inline -e/-b は使わない (CF-20260527-013、env-acquisition-guide §0.5.3)。
set -euo pipefail

if ! command -v vercel >/dev/null 2>&1; then
  echo "Error: vercel CLI not found. Install: npm i -g vercel" >&2
  exit 1
fi

bash "$(dirname "$0")/sync-prod-env.sh"

echo
echo "=== vercel deploy --prod ==="
vercel deploy --prod
