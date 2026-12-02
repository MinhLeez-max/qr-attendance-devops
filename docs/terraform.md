# Terraform for the local Docker platform

Lesson 11 plans the Docker infrastructure used by Compose. It uses the `kreuzwerker/docker` provider and the shared `terraform/modules/compose-platform` module. Each environment proposes an application bridge network, an internal database bridge network, and a named volume for PostgreSQL. Compose continues to manage application and migration containers.

| Root module | Resource prefix | Local state |
|---|---|---|
| `terraform/environments/dev` | `qr-attendance-tf-dev` | `terraform/environments/dev/terraform.tfstate` |
| `terraform/environments/staging` | `qr-attendance-tf-staging` | `terraform/environments/staging/terraform.tfstate` |

Each root has a separate local backend and provider lock file. Commit the lock files. Keep state, saved plans and the provider download directory out of Git. The configuration takes a Docker endpoint and does not need application credentials. State for a shared environment would need a separate backend and access policy decision. [Terraform local backend](https://developer.hashicorp.com/terraform/language/backend/local) · [Docker provider](https://registry.terraform.io/providers/kreuzwerker/docker/4.7.0)

## Validate and review

From the repository root in PowerShell, verify that the selected Docker context is local, then run:

```powershell
$endpoint = docker context inspect --format '{{.Endpoints.docker.Host}}'
terraform fmt -check -recursive terraform
foreach ($name in 'dev', 'staging') {
    $rootModule = "terraform/environments/$name"
    terraform "-chdir=$rootModule" init -input=false
    if ($LASTEXITCODE -ne 0) { throw "Initialization failed for $name" }
    terraform "-chdir=$rootModule" validate
    if ($LASTEXITCODE -ne 0) { throw "Validation failed for $name" }
    terraform "-chdir=$rootModule" plan -input=false -detailed-exitcode "-var=docker_host=$endpoint" '-out=review.tfplan'
    if ($LASTEXITCODE -ne 2) { throw "Expected a changes-only plan for a fresh $name state" }
    terraform "-chdir=$rootModule" show -no-color review.tfplan
}
```

With `-detailed-exitcode`, Terraform returns `2` for a valid plan with changes, `0` for a valid plan without changes, and `1` for an error. The expected fresh plan adds three resources per environment. Review the resource names, the internal database network, and any update or delete action before approving an apply.

## Compose integration

After the planned infrastructure has been applied separately, read the selected root module's `compose_environment` output and pass `TF_APP_NETWORK`, `TF_DATABASE_NETWORK` and `TF_POSTGRES_VOLUME` to Compose alongside the normal variables. Select a distinct Compose project name and frontend port for each environment. Include `compose.app.terraform.yml` after `compose.app.yml`. The override makes Compose consume the existing Docker resources as external resources, so their lifecycle stays with Terraform. The original Compose files also work independently.

The PostgreSQL volume has `prevent_destroy` in Terraform. Keep the state and volume together when changing the configuration. This lesson validates the plan and Compose mapping before provisioning.

## Lesson 11 verification

On 02/12/2026, Terraform v1.16.5 on Windows and Docker Engine 29.8.0 passed `terraform fmt -check -recursive terraform`, `terraform validate`, and `terraform plan -detailed-exitcode` for both root modules. Registry access was intermittent, so the final run used a local filesystem mirror of the already downloaded provider with `init -lockfile=readonly`.

| Environment | Plan exit | Add | Change | Destroy |
|---|---:|---:|---:|---:|
| dev | 2 | 3 | 0 | 0 |
| staging | 2 | 3 | 0 | 0 |

The saved plans were read with `terraform show -json` to verify distinct resource names and an internal database network in each environment. `docker compose config` resolved both sets of external resource names with fixture values. No apply was run. Runtime attachment of the new networks and volume remains to be verified when provisioning is approved.
