terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}

variable "environment" {
  description = "Environment suffix used to isolate Docker resources."
  type        = string

  validation {
    condition     = contains(["dev", "staging"], var.environment)
    error_message = "Choose dev or staging."
  }
}

locals {
  prefix = "qr-attendance-tf-${var.environment}"
}

resource "docker_network" "app" {
  name   = "${local.prefix}-app"
  driver = "bridge"
}

resource "docker_network" "database" {
  name     = "${local.prefix}-database"
  driver   = "bridge"
  internal = true
}

resource "docker_volume" "postgres" {
  name   = "${local.prefix}-postgres"
  driver = "local"

  lifecycle {
    prevent_destroy = true
  }
}

output "compose_environment" {
  description = "Environment variables consumed by the Compose Terraform override."
  value = {
    TF_APP_NETWORK      = docker_network.app.name
    TF_DATABASE_NETWORK = docker_network.database.name
    TF_POSTGRES_VOLUME  = docker_volume.postgres.name
  }
}
