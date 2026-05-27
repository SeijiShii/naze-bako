#!/usr/bin/env bash
# ローカル開発 launcher（O36）。db target 時点では DB マイグレーション + テストの土台のみ。
# UI/API（Vite + vercel dev）は questions の Phase 3.5 bootstrap で追補する。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "[dev] なんで?の貯金箱 — ローカル開発"

if [ ! -d node_modules ]; then
  echo "[dev] 依存をインストール: npm install"
  npm install
fi

if [ ! -f .env.local ]; then
  echo "[dev] 警告: .env.local がありません（.env.example を参照して作成してください）"
fi

echo "[dev] マイグレーション生成（スキーマ→SQL）"
npx drizzle-kit generate

# DATABASE_URL があれば適用（無ければ pglite テストのみ可能）
if [ -n "${DATABASE_URL:-}" ]; then
  echo "[dev] Neon dev branch へマイグレーション適用"
  npx drizzle-kit migrate
else
  echo "[dev] DATABASE_URL 未設定 — マイグレーション適用はスキップ（unit テストは pglite で実行可）"
fi

echo "[dev] smoke: unit テスト実行"
npm test

echo "[dev] OK（UI/API 起動は questions Phase 3.5 で dev.sh に追補予定）"
