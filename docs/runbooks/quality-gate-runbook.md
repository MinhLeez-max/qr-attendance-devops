# Quality Gate Runbook

## 1. Purpose

This runbook provides operational instructions for executing, monitoring and troubleshooting the QR Attendance Quality Gate.

## 2. Prerequisites

- Git
- Node.js and npm
- Docker Engine or Docker Desktop
- Docker Compose V2
- PowerShell on Windows or Bash on Linux
- Project source code and package lock files

## 3. Environment Preparation

Run from the project root:

```bash
npm --prefix backend ci
npm --prefix qr-service ci
npm --prefix frontend ci
```

Generate the Prisma Client:

```bash
cd backend
npx prisma generate
cd ..
```

Verify Docker:

```bash
docker version
docker compose version
docker info
```

## 4. Execute Quality Gate

### Windows

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-quality-gate.ps1
$LASTEXITCODE
```

### Linux

```bash
bash scripts/run-quality-gate.sh
echo $?
```

Expected successful result:

```text
QUALITY GATE: PASS
Exit Code: 0
```

## 5. Troubleshooting

### Incident 01 – Docker unavailable

Symptoms:

- Docker daemon connection failed.
- Docker Availability failed.

Actions:

1. Start Docker Desktop or Docker Engine.
2. Execute `docker info`.
3. Verify Docker Compose availability.
4. Retry the Quality Gate.

### Incident 02 – Backend lint failure

Diagnostic command:

```bash
npm --prefix backend run lint
```

Resolve reported ESLint errors and rerun the command.

### Incident 03 – Backend test failure

Diagnostic command:

```bash
npm --prefix backend run test:ci
```

Review failed assertions, test mocks and environment configuration.

Do not disable failing tests to bypass the Quality Gate.

### Incident 04 – QR Service test failure

Diagnostic command:

```bash
npm --prefix qr-service run test:ci
```

Verify QR generation, expiration, token verification and internal API authentication tests.

### Incident 05 – Frontend test failure

Diagnostic command:

```bash
npm --prefix frontend run test:ci
```

Review Vitest assertions, component rendering, MSW handlers and test setup.

### Incident 06 – Frontend build failure

Diagnostic command:

```bash
npm --prefix frontend run build
```

Resolve TypeScript errors, invalid imports and build configuration issues.

### Incident 07 – Coverage threshold failure

Diagnostic command:

```bash
node scripts/quality/check-coverage.cjs
```

Review `reports/quality/coverage-report.md`.

Identify uncovered source files and implement additional tests.

Do not reduce coverage thresholds without justification and code review.

### Incident 08 – Missing coverage report

Regenerate the coverage reports:

```bash
npm --prefix backend run test:coverage
npm --prefix qr-service run test:coverage
npm --prefix frontend run test:coverage
```

Verify that all three coverage-summary.json files exist.

### Incident 09 – PostgreSQL integration test failure

Inspect the test database environment:

```bash
docker compose -p qr-attendance-test -f docker-compose.test.yml ps
docker compose -p qr-attendance-test -f docker-compose.test.yml logs
```

Verify:

- Docker availability
- PostgreSQL health
- Test database configuration
- Prisma migration status
- Port 5433 availability

If no integration test is currently running, remove the isolated test environment:

```bash
docker compose -p qr-attendance-test -f docker-compose.test.yml down --remove-orphans
```

Never remove the development or production database to resolve a test failure.

### Incident 10 – Bash line ending failure

Verify that shell scripts use LF line endings:

```bash
git check-attr eol -- scripts/run-quality-gate.sh
bash -n scripts/run-quality-gate.sh
```

Convert CRLF to LF when required.

## 6. Recovery Procedure

1. Identify the first failed Quality Gate stage.
2. Review its error output.
3. Execute the failed stage independently.
4. Resolve the root cause.
5. Rerun the complete Quality Gate.
6. Confirm exit code 0.
7. Review the generated reports.
8. Commit the verified fix.

## 7. Escalation

| Incident category | Responsible role |
|---|---|
| Backend errors | Backend Developer |
| QR Service errors | Service Developer |
| Frontend errors | Frontend Developer |
| Database errors | Backend / Database Developer |
| Automation errors | DevOps Engineer |
| Infrastructure errors | DevOps Engineer |

## 8. Security Rules

- Never commit real credentials or access tokens.
- Never execute integration tests against production databases.
- Never bypass mandatory quality checks.
- Never publish sensitive environment variables in logs.
- Review all changes to quality thresholds.

## 9. Definition of Done

- All lint checks pass.
- All automated tests pass.
- Coverage requirements are satisfied.
- Frontend production build succeeds.
- PostgreSQL integration tests pass.
- Quality Gate returns exit code 0.
- Generated reports are available.
- Source code changes are reviewed before merging.