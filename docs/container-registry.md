# Container registry

## Image names and release tags

The namespace is `<registry>/<namespace>`. Publish four images under it: `backend`, `qr-service`, `frontend` and `migrate`. The migration image builds the backend Dockerfile's `migrations` target. PostgreSQL uses the upstream image.

One build produces two tags per image, for example `v0.9.0` and `sha-<full-commit-sha>`. The script adds OCI version and revision labels. Treat released version and SHA tags as immutable. Allocate a fresh version for a new release and record the registry digest returned by each push. A digest is the stable identifier for an exact manifest.

The script checks the three build contexts before assigning the Git SHA. Without `-Push` it only builds and tags images locally.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publish-images.ps1 -ImagePrefix 127.0.0.1:51957/qr-attendance -Version v0.9.0 -Push
```

Before running the example, start a local registry on a free port on the Linux Docker Engine's loopback. This mode uses host networking and keeps blobs in temporary storage until the registry container stops:

```powershell
docker run --rm -d --name qr-attendance-registry-demo --network host --tmpfs /var/lib/registry:size=1g -e REGISTRY_HTTP_ADDR=127.0.0.1:51957 -e OTEL_TRACES_EXPORTER=none registry:3
docker exec qr-attendance-registry-demo wget -q -O - http://127.0.0.1:51957/v2/
```

For an external registry, use an approved TLS endpoint and namespace. Use a scoped write credential for the publisher and a read-only credential for the deployer. Supply the secret from the CI credential store via `docker login --password-stdin`, or use the desktop's credential helper for interactive work. Keep registry credentials outside the repository and separate from application environment values. [Docker login](https://docs.docker.com/reference/cli/docker/login/) · [Distribution deployment guide](https://distribution.github.io/distribution/about/deploying/)

## Run images from a registry

Set `REGISTRY_IMAGE_PREFIX` and `REGISTRY_IMAGE_TAG` in the ignored `.env.compose` file or the current process. Set the application variables as in the [Compose guide](docker-compose.md). Use the same tag for all four project images to keep the application and migration schema aligned.

```powershell
docker compose --env-file .env.compose -f compose.app.yml -f compose.app.registry.yml config --quiet
docker compose --env-file .env.compose -f compose.app.yml -f compose.app.registry.yml pull --policy always
docker compose --env-file .env.compose -f compose.app.yml -f compose.app.registry.yml up -d --no-build --pull never --wait
```

The registry override removes the four local build definitions. To check a release against a temporary database, run:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/smoke-compose.ps1 -RegistryImagePrefix 127.0.0.1:51957/qr-attendance -RegistryImageTag v0.9.0
```

Registry smoke mode pulls the images before starting and then runs the same QR workflow as the local-build smoke test.

After the local exercise finishes, stop the demo registry with `docker stop qr-attendance-registry-demo`.

## Lesson 9 verification

On 02/12/2026, Docker Engine 29.8.0 and Compose 5.5.1 built and pushed four images to a temporary Distribution registry bound to the engine's loopback. Each image was tagged `v0.9.0` and `sha-0e8dbe6f027963a17b3b7900060ea9bd342a70f8`. Registry manifest responses confirmed that both tags resolved to the same digest for each image.

| Image | Registry manifest digest |
|---|---|
| Backend | `sha256:503059b4f0e85b1bea7602880697857c5fcec6d2c0db14fd3bba505525eabbe9` |
| QR Service | `sha256:1afcac453857d8ce9e257045ccd4b39e33b4663754530b13b1562d7994f64702` |
| Frontend | `sha256:0e4a5ee34d0b84f4169e076aa68c2026d2950a1119ba319300e93f7b27c0a906` |
| Migrate | `sha256:9d6e9a7eb454f6b3df09ab5683597ab166a3ac527ccbacd7d9b6012a9d3d30d7` |

Compose pulled all four SHA-tagged images, started the isolated stack with local builds disabled, and passed the QR attendance workflow. The run created a session, generated a QR, recorded attendance with HTTP 201, rejected a duplicate with HTTP 409, returned exactly one history entry and closed the session. Docker image inspection confirmed the source revision in all four pulled images. The registry and smoke stack were stopped after the test. External TLS and registry credentials were outside this local verification.
