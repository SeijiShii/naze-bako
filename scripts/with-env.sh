#!/usr/bin/env bash
# scripts/with-env.sh — CLI env load 統合 launcher (CF-20260528-015)
#
# Usage:
#   bash scripts/with-env.sh <cmd> [args...]
#   ENV_FILE=.env.production.local bash scripts/with-env.sh <cmd>
#
# Loads .env.development.local (DEV/test keys) by default and execs the given cmd.
# dotenv-compatible parser:
#   - skip blank lines and lines starting with `#`
#   - strip whitespace + inline `#` comments (keep `#` inside values without leading space)
#   - trim surrounding quotes
#   - preserve special chars in values (& in URLs etc.) — bash `source` would mangle these
set -euo pipefail

ENV_FILE="${ENV_FILE:-.env.development.local}"
if [ ! -f "$ENV_FILE" ]; then
  echo "Error: $ENV_FILE not found" >&2
  echo "Tip: copy from $(echo "$ENV_FILE" | sed 's/\.local$/.example/') and fill values" >&2
  exit 1
fi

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
  export "$key=$val"
done < "$ENV_FILE"

if [ "$#" -eq 0 ]; then
  echo "Usage: bash scripts/with-env.sh <cmd> [args...]" >&2
  exit 2
fi

# local npm bin を PATH に追加 (drizzle-kit / vitest 等の local CLI を npm script を
# 介さず with-env.sh 直叩きで起動できるように。直叩きだと PATH に入らず not found になる)。
if [ -d "node_modules/.bin" ]; then
  PATH="$PWD/node_modules/.bin:$PATH"
fi

exec "$@"
