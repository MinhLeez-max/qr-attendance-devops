# Docker Compose

The application stack uses `compose.app.yml`. The existing `docker-compose.yml` remains available for the standalone development database, and the quality gate continues to use `docker-compose.test.yml`.

## Configure and start

Copy `compose.env.example` to the Git-ignored `.env.compose`. Set `POSTGRES_PASSWORD`, `DATABASE_URL`, `JWT_SECRET`, `QR_TOKEN_SECRET`, and `QR_INTERNAL_API_KEY` before starting. Use random values of at least 32 characters for application secrets. The database URL must use the same database, user and password as PostgreSQL, with host `postgres` and port `5432`. Percent-encode any URL-reserved characters in the database password. Set `APP_ORIGIN` to the browser-facing origin.

```powershell
Copy-Item compose.env.example .env.compose
docker compose --env-file .env.compose -f compose.app.yml config --quiet
docker compose --env-file .env.compose -f compose.app.yml up -d --build --wait
docker compose --env-file .env.compose -f compose.app.yml ps -a
```

The production configuration publishes the Nginx frontend on loopback port 8080 by default. Nginx forwards same-origin `/api/` requests to the backend. Backend and QR Service communicate on the application network. PostgreSQL and the one-shot migration job share a separate internal network with the backend. Backend starts after migrations succeed and QR Service becomes healthy. The named PostgreSQL volume retains data across ordinary stops and restarts.

The production stack applies migrations without adding demo accounts. Configure HTTPS at an ingress or reverse proxy for browser camera access beyond localhost. To stop the stack and retain database data:

```powershell
docker compose --env-file .env.compose -f compose.app.yml down
```

## Development

Add the development override to make PostgreSQL, the backend and QR Service reachable through loopback ports 5436, 4000 and 3001. This override runs the same built images. Choose free ports via `DEV_POSTGRES_PORT`, `DEV_BACKEND_PORT`, `DEV_QR_PORT` and `FRONTEND_PORT` when running another stack on the same host.

```powershell
docker compose --env-file .env.compose -f compose.app.yml -f compose.app.dev.yml up -d --build --wait
```

Use the same pair of Compose files for subsequent commands. Use different Compose project names and environment files to run development and production side by side.

## Smoke test

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/smoke-compose.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/smoke-compose.ps1 -Development
```

Run these sequentially. Each invocation uses a random project name, ephemeral PostgreSQL storage, temporary credentials, and available loopback ports. It runs the existing demo seed only against that isolated stack, then sends requests through Nginx to create a session, generate a real QR token, check in, reject duplicate attendance, read the recorded attendance and close the session. The script removes its containers and networks after execution.

## Lesson 8 verification

On 02/12/2026, `docker compose config` validated both configurations with fixture environment values. The checks confirmed production port isolation, the internal database network, the named volume, migration dependencies and loopback-only development ports. The PowerShell parser accepted the smoke script.

The first smoke run, project `qr-attendance-smoke-4604f114`, stopped at container creation because Docker storage was read-only. After freeing space and restarting Docker Desktop, all five previously running containers returned and the two stale smoke networks were removed. A cached migration image then failed to read Prisma's package metadata. Rebuilding without cached layers resolved that startup failure.

| Run | Project | Result |
|---|---|---|
| Production configuration, `scripts/smoke-compose.ps1 -NoCache` | `qr-attendance-smoke-1275c500` | PASS |
| Development override, `scripts/smoke-compose.ps1 -Development` | `qr-attendance-smoke-f141bcb6` | PASS |

Both runs completed migrations, brought all four long-running services to healthy, and used real QR Service requests through the backend. Through Nginx, session creation and check-in returned HTTP 201, the duplicate check-in returned HTTP 409, attendance history contained exactly one matching record, and closing the session returned HTTP 200. The script removed each run's containers and networks. Both databases used tmpfs, so persistence of the production named volume across container recreation and QR scanning with a browser camera remain unverified.
