#!/usr/bin/env bash
# scripts/sync-prod-env.sh — .env.production.local を Vercel production env に同期 (CF-20260528-014/015)
#
# Idempotent: 既存 key を一度 rm してから add (上書きと等価)。空値 key は production から削除。
# 値は stdin 経由で `vercel env add` に渡す (シェル履歴に秘密を残さない)。
set -euo pipefail

ENV_FILE=".env.production.local"
if [ ! -f "$ENV_FILE" ]; then
  echo "Error: $ENV_FILE not found" >&2
  echo "Tip: cp .env.production.example .env.production.local && edit (本番 live キーを記入)" >&2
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

echo "=== Sync $ENV_FILE → Vercel production env ==="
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

  if [ -z "$val" ]; then
    echo "  - $key: empty → remove from production"
    vercel env rm "$key" production -y >/dev/null 2>&1 || true
    continue
  fi

  echo "  + $key: sync to production (****${val: -4})"
  vercel env rm "$key" production -y >/dev/null 2>&1 || true
  printf '%s' "$val" | vercel env add "$key" production >/dev/null
  COUNT=$((COUNT + 1))
done < "$ENV_FILE"

echo "Synced $COUNT key(s)."
