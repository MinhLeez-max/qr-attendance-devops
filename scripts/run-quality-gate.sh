
#!/usr/bin/env bash

set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "${ROOT_DIR}"

on_error() {
    local result=$?

    echo ""
    echo "================================"
    echo "QUALITY GATE: FAIL"
    echo "Exit Code: ${result}"
    echo "================================"

    exit "${result}"
}

trap on_error ERR

run_step() {
    local name="$1"

    shift

    echo ""
    echo "================================"
    echo "${name}"
    echo "================================"

    "$@"

    echo "PASS: ${name}"
}

echo ""
echo "QR ATTENDANCE QUALITY GATE"
echo "Platform: Bash"
echo "Project: ${ROOT_DIR}"

# Clear the previous run's XML, including for steps this run may never reach.
rm -f -- \
    "${ROOT_DIR}/backend/test-results/unit-api.xml" \
    "${ROOT_DIR}/backend/test-results/integration.xml" \
    "${ROOT_DIR}/qr-service/test-results/unit-api.xml" \
    "${ROOT_DIR}/frontend/test-results/unit-component.xml"

# Check required tools
command -v node
command -v npm
command -v docker

run_step \
    "Docker Availability" \
    docker info --format "{{.ServerVersion}}"

run_step \
    "Docker Compose Availability" \
    docker compose version

# Remove stale reports
rm -rf \
    "${ROOT_DIR}/backend/coverage" \
    "${ROOT_DIR}/qr-service/coverage" \
    "${ROOT_DIR}/frontend/coverage" \
    "${ROOT_DIR}/reports/quality"

# 1. Backend Lint
run_step \
    "Backend Lint" \
    npm --prefix backend run lint

# 2. Backend Tests
run_step \
    "Backend Tests" \
    npm --prefix backend run test:ci

# 3. QR Service Lint
run_step \
    "QR Service Lint" \
    npm --prefix qr-service run lint

# 4. QR Service Tests
run_step \
    "QR Service Tests" \
    npm --prefix qr-service run test:ci

# 5. Frontend Lint
run_step \
    "Frontend Lint" \
    npm --prefix frontend run lint

# 6. Frontend Tests
run_step \
    "Frontend Tests" \
    npm --prefix frontend run test:ci

# 7. Frontend Build
run_step \
    "Frontend Build" \
    npm --prefix frontend run build

# 8. Coverage Quality Gate
run_step \
    "Coverage Quality Gate" \
    node scripts/quality/check-coverage.cjs

# 9. PostgreSQL Integration Tests
run_step \
    "PostgreSQL Integration Tests" \
    bash scripts/run-integration-tests.sh

echo ""
echo "================================"
echo "QUALITY GATE: PASS"
echo "Exit Code: 0"
echo "================================"

exit 0
