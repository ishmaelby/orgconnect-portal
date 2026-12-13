variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Short project name used in resource names"
  type        = string
  default     = "orgconnect"
}

variable "owner_name" {
  description = "Owner of the resources (used in tags)"
  type        = string
  default     = "BYAKATONDA ISHMAEL"
}

variable "registration_number" {
  description = "Student registration number (used in tags)"
  type        = string
  default     = "MAY24/BCS/4377U"
}

variable "github_repository" {
  description = "GitHub repository allowed to assume the role, in the form OWNER/REPO"
  type        = string

  validation {
    condition     = can(regex("^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$", var.github_repository))
    error_message = "github_repository must look like OWNER/REPO, e.g. ishmael-byakatonda/orgconnect-portal."
  }
}

variable "deploy_branch" {
  description = "Branch that is allowed to deploy"
  type        = string
  default     = "main"
}

variable "state_bucket_name" {
  description = "Globally unique name of the S3 bucket that stores Terraform state"
  type        = string
}

variable "site_bucket_name" {
  description = "Globally unique name of the S3 bucket that hosts the website (must match the website stack)"
  type        = string
}

variable "state_key_prefix" {
  description = "Folder inside the state bucket where the website stack keeps its state"
  type        = string
  default     = "orgconnect"
}
