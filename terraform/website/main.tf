# -----------------------------------------------------------------------------
# WEBSITE STACK - S3 static website hosting for the OrgConnect Portal
# Author: BYAKATONDA ISHMAEL - MAY24/BCS/4377U
# -----------------------------------------------------------------------------

locals {
  common_tags = {
    Project      = var.project_name
    Environment  = var.environment
    Owner        = var.owner_name
    Registration = var.registration_number
    ManagedBy    = "Terraform"
    Application  = "OrgConnect Portal"
  }
}

# 1. The bucket that holds the website files
resource "aws_s3_bucket" "site" {
  bucket        = var.site_bucket_name
  force_destroy = true # allows "terraform destroy" even when files are inside

  tags = {
    Name = var.site_bucket_name
  }
}

# 2. Bucket owner owns every object (ACLs disabled - AWS best practice)
resource "aws_s3_bucket_ownership_controls" "site" {
  bucket = aws_s3_bucket.site.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

# 3. Allow a public bucket POLICY (needed for a public website) but keep ACLs blocked
resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}

# 4. Static website hosting configuration
resource "aws_s3_bucket_website_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  index_document {
    suffix = var.index_document
  }

  error_document {
    key = var.error_document
  }
}

# 5. Versioning keeps previous copies of every file (easy rollback)
resource "aws_s3_bucket_versioning" "site" {
  bucket = aws_s3_bucket.site.id
  versioning_configuration {
    status = "Enabled"
  }
}

# 6. Encryption at rest
resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# 7. Delete old file versions after 30 days to control cost
resource "aws_s3_bucket_lifecycle_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    id     = "expire-old-versions"
    status = "Enabled"

    filter {}

    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }

  depends_on = [aws_s3_bucket_versioning.site]
}

# 8. Public READ-ONLY access to the website files
data "aws_iam_policy_document" "public_read" {
  statement {
    sid       = "PublicReadGetObject"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }
  }
}

resource "aws_s3_bucket_policy" "public_read" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.public_read.json

  # The public-access block must be relaxed before a public policy is accepted
  depends_on = [aws_s3_bucket_public_access_block.site]
}
