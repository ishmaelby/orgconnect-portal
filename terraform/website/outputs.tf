output "bucket_name" {
  description = "Name of the S3 bucket that hosts the website"
  value       = aws_s3_bucket.site.bucket
}

output "bucket_arn" {
  description = "ARN of the website bucket"
  value       = aws_s3_bucket.site.arn
}

output "aws_region" {
  description = "Region the website is deployed in"
  value       = var.aws_region
}

output "website_endpoint" {
  description = "S3 static website endpoint (host name)"
  value       = aws_s3_bucket_website_configuration.site.website_endpoint
}

output "website_url" {
  description = "Open this URL in a browser to view the portal"
  value       = "http://${aws_s3_bucket_website_configuration.site.website_endpoint}"
}

output "resource_tags" {
  description = "Tags applied to the resources"
  value       = local.common_tags
}
