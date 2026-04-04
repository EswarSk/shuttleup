#!/usr/bin/env bash
set -euo pipefail

DATA_DIR="${1:-.local/postgres}"
PORT="${POSTGRES_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-shuttleup}"
DB_USER="${POSTGRES_USER:-postgres}"
export PATH="/data/linuxbrew/.linuxbrew/opt/postgresql@16/bin:$PATH"

if ! command -v initdb >/dev/null 2>&1; then
  echo "PostgreSQL 16 is not installed in Homebrew yet."
  echo "Install it with: brew install postgresql@16"
  exit 1
fi

mkdir -p "$DATA_DIR"

if [ ! -f "$DATA_DIR/PG_VERSION" ]; then
  initdb -D "$DATA_DIR" -U "$DB_USER" >/dev/null
fi

if ! pg_ctl -D "$DATA_DIR" status >/dev/null 2>&1; then
  pg_ctl -D "$DATA_DIR" -o "-p $PORT" -l "$DATA_DIR/postgres.log" start >/dev/null
fi

createdb -p "$PORT" -U "$DB_USER" "$DB_NAME" >/dev/null 2>&1 || true

echo "Local PostgreSQL running"
echo "  data dir: $DATA_DIR"
echo "  port: $PORT"
echo "  db: $DB_NAME"
echo "  user: $DB_USER"
echo "  url: postgres://$DB_USER@$HOSTNAME:$PORT/$DB_NAME"
