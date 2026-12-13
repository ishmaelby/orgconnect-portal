output "aws_account_id" {
  description = "AWS account the resources were created in"
  value       = data.aws_caller_identity.current.account_id
}

output "state_bucket_name" {
  description = "Put this name in terraform/website/backend.tf"
  value       = aws_s3_bucket.tf_state.bucket
}

output "github_oidc_provider_arn" {
  description = "ARN of the GitHub OIDC identity provider"
  value       = aws_iam_openid_connect_provider.github.arn
}

output "github_deploy_role_arn" {
  description = "Save this as the GitHub repository variable AWS_ROLE_ARN"
  value       = aws_iam_role.github_deploy.arn
}
