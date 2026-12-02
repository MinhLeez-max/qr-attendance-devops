# Production container images

Build each image from its own directory so its `.dockerignore` limits which files reach Docker.

```bash
docker build -t qr-attendance-lesson7/backend:local backend
docker build -t qr-attendance-lesson7/qr-service:local qr-service
docker build -t qr-attendance-lesson7/frontend:local frontend
```

The Node images run as the `node` user and install runtime dependencies from lockfiles. Backend generates Prisma Client in the build stage before pruning development dependencies. The frontend copies Vite's production output into unprivileged Nginx. All three builds retain the npm download cache between runs.

| Image | Default container port | Health check |
|---|---:|---|
| Backend | 4000 | `/health/ready`, including PostgreSQL |
| QR Service | 3001 | `/health/ready` |
| Frontend | 8080 | `/healthz` |

Supply the backend and QR Service environment variables at runtime. Backend requires a reachable PostgreSQL database, `DATABASE_URL`, `JWT_SECRET` and `QR_INTERNAL_API_KEY`. QR Service requires `QR_TOKEN_SECRET` and `INTERNAL_API_KEY`. The two internal API key variables must carry the same value. Configure `QR_SERVICE_URL` for the backend's network. Apply the Prisma migrations as a separate deployment step before serving application traffic.

Nginx serves SPA routes from `index.html` and proxies same-origin `/api/` requests to `backend:4000`. Use a Docker user-defined network with a `backend` alias. The frontend health check covers Nginx availability. Configure HTTPS at the ingress or reverse proxy for browser camera access outside localhost.

## Lesson 7 verification

Verified on 02/12/2026 with Docker Desktop 29.8.0 on Windows, on branch `feat/multi-stage-dockerfiles` based on `3164a0d`. The first frontend build exposed a missing `.dockerignore` allowance for `nginx.conf`. The updated build and a subsequent warm rebuild passed.

| Image | Bytes reported by Docker | Runtime UID | Cached steps on warm build | Health |
|---|---:|---:|---:|---|
| Backend | 709975658 | 1000 | 8 | healthy |
| QR Service | 359183742 | 1000 | 6 | healthy |
| Frontend | 91856164 | 101 | 7 | healthy |

The smoke test used a temporary user-defined network and PostgreSQL 16 with a tmpfs data directory and no published ports. `docker inspect` confirmed health. `docker exec` confirmed non-root UIDs, absence of `.env` and Jest in both Node runtime images, SPA fallback at `/attendance/sessions`, retrieval of a generated JavaScript asset, and the backend's JSON response via Nginx at `/api/`. The temporary containers and network were removed. Full Compose deployment and the attendance workflow are covered by Lesson 8.
