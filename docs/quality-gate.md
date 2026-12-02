# Quality Gate – QR Attendance DevOps

## 1. Overview

The Quality Gate ensures that application source code meets predefined quality requirements before containerization and deployment.

It follows the fail-fast principle: if any mandatory quality check fails, subsequent pipeline stages must not proceed.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Backend testing | Jest, Supertest |
| QR Service testing | Jest, Supertest |
| Frontend testing | Vitest, React Testing Library, MSW |
| Integration testing | PostgreSQL, Prisma, Docker Compose |
| Static analysis | ESLint |
| Code coverage | Istanbul, V8 |
| Automation | PowerShell, Bash |
| CI/CD | Jenkins (planned) |

## 3. Testing Strategy

| Testing component | Tests passed in the Lesson 6.6 verification |
|---|---:|
| Backend Unit and API Tests | 138 |
| QR Service Unit and API Tests | 38 |
| PostgreSQL Integration Tests | 31 |
| Frontend Tests | 251 |
| Total | 458 |

Actual executed test counts must be verified from test reports.

## 4. Coverage Requirements

| Metric | Backend | QR Service | Frontend |
|---|---:|---:|---:|
| Statements | 70% | 80% | 50% |
| Branches | 60% | 70% | 40% |
| Functions | 70% | 80% | 50% |
| Lines | 70% | 80% | 50% |

The authoritative thresholds are defined in `scripts/quality/coverage-thresholds.json`.

Threshold changes require code review.

## 5. Quality Gate Stages

1. Docker availability verification
2. Backend lint
3. Backend automated tests
4. QR Service lint
5. QR Service automated tests
6. Frontend lint
7. Frontend automated tests
8. Frontend production build
9. Coverage threshold validation
10. PostgreSQL integration tests

The Bash implementation additionally checks Docker Compose availability.

## 6. Execution

### Windows

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-quality-gate.ps1
```

### Linux

```bash
bash scripts/run-quality-gate.sh
```

### Coverage validation only

```bash
node scripts/quality/check-coverage.cjs
```

## 7. Failure Policy

The Quality Gate fails when:

- Static analysis detects errors.
- Automated tests fail.
- Frontend production build fails.
- Coverage reports are missing or invalid.
- Coverage falls below configured thresholds.
- PostgreSQL integration tests fail.

A non-zero exit code must prevent subsequent deployment stages.

## 8. Generated Reports

| Report | Location |
|---|---|
| Backend Coverage | backend/coverage/ |
| QR Service Coverage | qr-service/coverage/ |
| Frontend Coverage | frontend/coverage/ |
| JSON Coverage Report | reports/quality/coverage-report.json |
| Markdown Coverage Report | reports/quality/coverage-report.md |
| Backend unit/API JUnit XML | `backend/test-results/unit-api.xml` |
| QR Service unit/API JUnit XML | `qr-service/test-results/unit-api.xml` |
| PostgreSQL integration JUnit XML | `backend/test-results/integration.xml` |
| Frontend JUnit XML | `frontend/test-results/unit-component.xml` |

Generated reports are excluded from Git. Each gate invocation clears the four JUnit files before running checks. If the gate stops early, reports may be absent for groups that did not run. Jenkins publishing is planned.

Use the exact JUnit paths above so CI consumers can distinguish the two backend test groups. Retain JUnit XML, each application's `coverage/lcov.info` and `coverage/coverage-summary.json`, and the aggregate reports under `reports/quality/` for the run being reviewed. When sharing evidence, record the commit SHA, exit code and test totals. Review report contents for sensitive data before publication.

## 9. Quality Gate Verification

| Scenario | Expected result |
|---|---|
| Coverage below threshold | FAIL |
| Missing coverage report | FAIL |
| Invalid JSON report | FAIL |
| Failed unit test | FAIL |
| ESLint error | FAIL |
| All mandatory checks passed | PASS |

Verification evidence is stored in `docs/evidence/quality-gate/`.

Actual coverage measurements are recorded in `coverage-baseline.md` and `coverage-baseline.json`.

## 10. Test Isolation

Unit tests must not depend on the development database.

Integration tests use an isolated PostgreSQL instance with a separate database, credentials and port.

The integration test environment is removed after execution.

## 11. Current Limitations

- Coverage does not guarantee the absence of software defects.
- Integration tests mock the external QR Service client.
- Browser end-to-end tests are not yet included.
- Security scanning is not yet part of this Quality Gate.
- Linux VM execution must be verified during infrastructure deployment.

## 12. Future Improvements

- Jenkins JUnit report publishing
- SonarQube integration
- Gitleaks secret scanning
- Trivy vulnerability scanning
- End-to-end testing
- Automated security quality gates

## 13. Quality Gate Workflow

```mermaid
flowchart TD
    A[Source Code] --> B[Lint]
    B --> C{Lint Passed?}
    C -- No --> X[Pipeline Failed]
    C -- Yes --> D[Automated Tests]
    D --> E{Tests Passed?}
    E -- No --> X
    E -- Yes --> F[Frontend Build]
    F --> G{Build Passed?}
    G -- No --> X
    G -- Yes --> H[Coverage Validation]
    H --> I{Coverage Passed?}
    I -- No --> X
    I -- Yes --> J[Integration Tests]
    J --> K{Integration Passed?}
    K -- No --> X
    K -- Yes --> L[Quality Gate Passed]
    L --> M[Docker Build]
```
