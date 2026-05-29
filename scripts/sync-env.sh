#!/usr/bin/env bash
# scripts/sync-env.sh — <env-file> を Vercel の指定 environment に同期 (汎用版, CF-20260528-014/015)
#
# Usage:
#   bash scripts/sync-env.sh <env-file> <target>
#   例) bash scripts/sync-env.sh .env.development.local preview     # test キーを preview へ
#       bash scripts/sync-env.sh .env.production.local  production  # live キーを production へ
#
# Idempotent: 既存 key を一度 rm してから add (上書きと等価)。空値 key は target から削除。
# 値は stdin 経由で `vercel env add` に渡す (シェル履歴に秘密を残さない)。値全文は表示しない (****last4 のみ)。
set -euo pipefail

ENV_FILE="${1:-}"
TARGET="${2:-}"
if [ -z "$ENV_FILE" ] || [ -z "$TARGET" ]; then
  echo "Usage: bash scripts/sync-env.sh <env-file> <production|preview|development>" >&2
  exit 2
fi
if [ ! -f "$ENV_FILE" ]; then
  echo "Error: $ENV_FILE not found" >&2
  exit 1
fi
if ! command -v vercel >/dev/null 2>&1; then
  echo "Error: vercel CLI not found. Install: npm i -g vercel" >&2
  exit 1
fi
if [ ! -d ".vercel" ]; then
  echo "Error: Vercel project not linked. Run 'vercel link' first." >&2
  exit 1
fi

echo "=== Sync $ENV_FILE → Vercel $TARGET env ==="
COUNT=0
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    ''|\#*) continue ;;
  esac
  line="$(printf '%s' "$line" | sed -E 's/[[:space:]]+#.*$//')"
  line="${line%"${line##*[![:space:]]}"}"
  [ -z "$line" ] && continue
  key="${line%%=*}"
  val="${line#*=}"
  val="${val%\"}"; val="${val#\"}"
  val="${val%\'}"; val="${val#\'}"

  # 未設定プレースホルダ (TODO_* / replace* / xxxx*) は空扱い = target から削除
  case "$val" in
    TODO_*|TODO|replace*|REPLACE*|xxxx*|XXXX*|'<'*'>') val="" ;;
  esac

  if [ -z "$val" ]; then
    echo "  - $key: empty/placeholder → remove from $TARGET"
    vercel env rm "$key" "$TARGET" -y >/dev/null 2>&1 || true
    continue
  fi

  echo "  + $key: sync to $TARGET (****${val: -4})"
  vercel env rm "$key" "$TARGET" -y >/dev/null 2>&1 || true
  printf '%s' "$val" | vercel env add "$key" "$TARGET" >/dev/null
  COUNT=$((COUNT + 1))
done < "$ENV_FILE"

echo "Synced $COUNT key(s) to $TARGET."
