
# Application
NODE_ENV=development
API_PORT=3000
QR_SERVICE_PORT=3001
FRONTEND_PORT=8080

# PostgreSQL
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=qr_attendance
POSTGRES_USER=attendance_user
POSTGRES_PASSWORD=CHANGE_ME

# Authentication
JWT_SECRET=CHANGE_ME

# QR Service
QR_SERVICE_URL=http://qr-service:3001
QR_TOKEN_SECRET=CHANGE_ME
QR_EXPIRATION_SECONDS=60

## Automated Testing and Quality Gate

The project includes automated unit tests, API tests, frontend tests and PostgreSQL integration tests.

### Testing Commands

| Component | Command |
|---|---|
| Backend Lint | `npm --prefix backend run lint` |
| Backend Tests | `npm --prefix backend run test:ci` |
| QR Service Lint | `npm --prefix qr-service run lint` |
| QR Service Tests | `npm --prefix qr-service run test:ci` |
| Frontend Lint | `npm --prefix frontend run lint` |
| Frontend Tests | `npm --prefix frontend run test:ci` |
| Frontend Build | `npm --prefix frontend run build` |

### Run Complete Quality Gate

Ensure dependencies are installed and Docker is running.

**Windows:**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-quality-gate.ps1
```

**Linux:**

```bash
bash scripts/run-quality-gate.sh
```

A successful execution returns exit code 0. Failed quality checks return a non-zero exit code.

### Quality Reports

Generated reports are available in:

- `backend/coverage/`
- `qr-service/coverage/`
- `frontend/coverage/`
- `reports/quality/`

### Documentation

- [Quality Gate Documentation](docs/quality-gate.md)
- [Quality Gate Runbook](docs/runbooks/quality-gate-runbook.md)
- [Coverage Baseline](docs/evidence/quality-gate/coverage-baseline.md)
- [Jenkins Quality Gate Integration](docs/jenkins-quality-gate.md)