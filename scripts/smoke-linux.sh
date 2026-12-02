#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
project="qr-attendance-linux-$(cat /proc/sys/kernel/random/uuid | cut -c1-8)"
override="$(mktemp)"
compose=(docker compose --project-name "$project" --env-file "$root/compose.env.example"
    -f "$root/compose.app.yml" -f "$override")

cleanup() {
    local code=$?
    trap - EXIT
    if ! "${compose[@]}" down; then
        echo "Cleanup failed for $project." >&2
        if (( code == 0 )); then code=1; fi
    fi
    rm -f -- "$override"
    exit "$code"
}

fixture_value() {
    tr -d '-' </proc/sys/kernel/random/uuid
}

export POSTGRES_DB=qr_attendance_linux_smoke
export POSTGRES_USER=attendance_smoke
export POSTGRES_PASSWORD="$(fixture_value)"
export DATABASE_URL="postgresql://$POSTGRES_USER:$POSTGRES_PASSWORD@postgres:5432/$POSTGRES_DB?schema=public"
export JWT_SECRET="$(fixture_value)"
export QR_TOKEN_SECRET="$(fixture_value)"
export QR_INTERNAL_API_KEY="$(fixture_value)"
export APP_ORIGIN=http://localhost:8080
export FRONTEND_BIND=127.0.0.1
export FRONTEND_PORT=8080
export LOG_LEVEL=info

cat >"$override" <<'YAML'
services:
  postgres:
    volumes: !reset []
    tmpfs:
      - /var/lib/postgresql/data
  frontend:
    ports: !reset []
YAML
trap cleanup EXIT

echo "Linux smoke project: $project"
"${compose[@]}" config --quiet
"${compose[@]}" up -d --build --wait --wait-timeout 150
"${compose[@]}" exec -T frontend wget -q -O /dev/null http://127.0.0.1:8080/healthz
api=$("${compose[@]}" exec -T frontend wget -q -O - http://127.0.0.1:8080/api/)
if [[ "$api" != *'QR Attendance API'* ]]; then
    echo "Unexpected API response through Nginx." >&2
    exit 1
fi
"${compose[@]}" ps -a
echo "PASS: Linux Compose migration, healthy services and Nginx API proxy"
