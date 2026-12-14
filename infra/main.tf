terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }
}

variable "project_id" {
  type = string
}

variable "region" {
  type    = string
  default = "asia-south1"
}

variable "image_uri" {
  type = string
}

resource "google_cloud_run_v2_service" "fhir_audit_eval" {
  name     = "fhir-ai-audit-eval-pipeline"
  location = var.region

  template {
    containers {
      image = var.image_uri
      ports {
        container_port = 8080
      }
      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
      }
    }
  }
}
