# Remote state: stored in the private, encrypted, versioned S3 bucket created
# by the bootstrap stack. "use_lockfile" makes Terraform write a .tflock file
# so two people (or two pipeline runs) cannot change the state at the same time.
#
# CHANGE "bucket" to the state_bucket_name output of the bootstrap stack.
terraform {
  backend "s3" {
    bucket       = "orgconnect-tfstate-byakatonda-4377u"
    key          = "orgconnect/website.tfstate"
    region       = "eu-north-1"
    encrypt      = true
    use_lockfile = true
  }
}
