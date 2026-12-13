variable "aws_region" {
  description = "AWS region where the website bucket is created"
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Project name used in tags"
  type        = string
  default     = "orgconnect"
}

variable "environment" {
  description = "Deployment environment name"
  type        = string
  default     = "production"

  validation {
    condition     = contains(["dev", "staging", "production"], var.environment)
    error_message = "environment must be one of: dev, staging, production."
  }
}

variable "site_bucket_name" {
  description = "Globally unique S3 bucket name for the website (lowercase, 3-63 characters)"
  type        = string
  default     = "orgconnect-portal-byakatonda-4377u"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$", var.site_bucket_name))
    error_message = "Bucket names must be 3-63 characters: lowercase letters, numbers, dots and hyphens."
  }
}

variable "index_document" {
  description = "Page returned for the website root"
  type        = string
  default     = "index.html"
}

variable "error_document" {
  description = "Page returned when an object is not found"
  type        = string
  default     = "index.html"
}

variable "owner_name" {
  description = "Owner tag value"
  type        = string
  default     = "BYAKATONDA ISHMAEL"
}

variable "registration_number" {
  description = "Registration number tag value"
  type        = string
  default     = "MAY24/BCS/4377U"
}
