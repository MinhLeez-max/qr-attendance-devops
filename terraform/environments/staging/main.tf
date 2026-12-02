terraform {
  required_version = ">= 1.6.0, < 2.0.0"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "4.7.0"
    }
  }

  backend "local" {
    path = "terraform.tfstate"
  }
}

variable "docker_host" {
  description = "Local Docker Engine endpoint. Null uses the provider's environment and defaults."
  type        = string
  default     = null
}

provider "docker" {
  host = var.docker_host
}

module "compose_platform" {
  source      = "../../modules/compose-platform"
  environment = "staging"
}

output "compose_environment" {
  description = "External resource names for the staging Compose project."
  value       = module.compose_platform.compose_environment
}
