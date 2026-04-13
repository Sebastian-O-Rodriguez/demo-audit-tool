#!/bin/bash
# Validate .env.compose before docker compose up.
set -euo pipefail

ENV_FILE=".env.compose"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Error: $ENV_FILE not found. Copy .env.example to $ENV_FILE and fill in values." >&2
  exit 1
fi

REQUIRED_KEYS=(
  "DATABASE_URL"
  "API_KEY"
  "NODE_ENV"
  "PORT"
)

MISSING=0
for key in "${REQUIRED_KEYS[@]}"; do
  val=$(grep -E "^${key}=" "$ENV_FILE" | cut -d= -f2-)
  if [[ -z "$val" ]]; then
    echo "Missing or empty: $key" >&2
    MISSING=1
  fi
done

if [[ $MISSING -eq 1 ]]; then
  echo "Fix the above in $ENV_FILE before running docker compose." >&2
  exit 1
fi

echo "Preflight OK — all required keys present."
