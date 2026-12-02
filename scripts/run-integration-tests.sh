
#!/usr/bin/env bash

set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

PROJECT="qr-attendance-test"

COMPOSE_FILE="${ROOT_DIR}/docker-compose.test.yml"

cleanup() {
    local result=$?

    trap - EXIT

    echo "Cleaning test environment..."

    docker compose \
        -p "${PROJECT}" \
        -f "${COMPOSE_FILE}" \
        down --remove-orphans || {
            if [ "${result}" -eq 0 ]; then
                result=1
            fi
        }

    exit "${result}"
}

trap cleanup EXIT

cd "${ROOT_DIR}"

echo "Starting PostgreSQL Test..."

docker compose \
    -p "${PROJECT}" \
    -f "${COMPOSE_FILE}" \
    up -d --wait

cd "${ROOT_DIR}/backend"

export DATABASE_URL="postgresql://attendance_test:attendance_test_password@127.0.0.1:5434/qr_attendance_test?schema=public"

echo "Applying Prisma migrations..."

npx prisma migrate deploy

echo "Generating Prisma Client..."

npx prisma generate

echo "Running Integration Tests..."

npm run test:integration

echo "All Integration Tests passed"
