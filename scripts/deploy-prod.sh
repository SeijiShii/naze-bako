#!/usr/bin/env bash
# scripts/deploy-prod.sh — 本番デプロイ (Build Output API + esbuild self-contained 関数)
#
# 流れ:
#   1. static build (vite、VITE_* を with-env.sh 経由で焼込)
#   2. Build Output 生成 (esbuild で関数を self-contained bundle 化 → @/ alias + node_modules を inline)
#   3. vercel deploy --prebuilt --prod (確定的にデプロイ)
#
# ⚠ なぜ remote build (vercel deploy --prod) でなく prebuilt か (O51):
#   @vercel/node は api/*.ts をファイル単位 transpile するだけで TS path alias (@/* → src/*) を
#   書き換えない → runtime で ERR_MODULE_NOT_FOUND: Cannot find package '@/db'。
#   esbuild で bundle 化し Build Output API (.vercel/output) を自前生成して --prebuilt で回避する。
#
# env を変えた時は先に同期 (このスクリプトは env を同期しない):
#   test:  bash scripts/sync-env.sh .env.development.local production
#   live:  bash scripts/sync-env.sh .env.production.local  production
# live build で live VITE_* を焼くには: ENV_FILE=.env.production.local bash scripts/deploy-prod.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v vercel >/dev/null 2>&1; then
  echo "Error: vercel CLI not found. Install: npm i -g vercel" >&2
  exit 1
fi

echo "=== 1) static build (vite, VITE_* 焼込) ==="
ENV_FILE="${ENV_FILE:-.env.development.local}" bash scripts/with-env.sh vite build

echo "=== 2) Build Output (esbuild self-contained 関数) ==="
node scripts/build-vercel.mjs

echo "=== 3) vercel deploy --prebuilt --prod ==="
vercel deploy --prebuilt --prod
