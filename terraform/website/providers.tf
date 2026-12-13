# AWS provider configuration.
# Credentials are NOT written here: locally they come from your AWS CLI login,
# and in GitHub Actions from short-lived OIDC credentials.
provider "aws" {
  region = var.aws_region

  # Tags added automatically to every resource that supports tags
  default_tags {
    tags = local.common_tags
  }
}
