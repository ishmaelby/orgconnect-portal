# OrgConnect Portal: Terraform + GitHub Actions + AWS S3

**Developer:** BYAKATONDA ISHMAEL
**Registration Number:** MAY24/BCS/4377U

OrgConnect is a web portal through which a small organisation publishes **information, announcements and resources** to its users. The infrastructure is defined with **Terraform**, and every change merged into `main` is tested and deployed to **Amazon S3 static website hosting** by **GitHub Actions**, which signs in to AWS with **OpenID Connect (OIDC)** instead of stored access keys.

![Pipeline](https://github.com/YOUR-GITHUB-USERNAME/orgconnect-portal/actions/workflows/pipeline.yml/badge.svg)

**Live site:** `http://orgconnect-portal-byakatonda-4377u.s3-website-us-east-1.amazonaws.com` (replace with your `website_url` output)

## Repository layout

```
orgconnect-portal/
├── app/                        # the web application (deployed to S3)
│   ├── index.html              # whole portal: HTML + CSS + JavaScript
│   ├── sw.js                   # service worker (offline cache)
│   ├── manifest.json           # installable web app manifest
│   ├── icon.svg
│   └── version.json            # version + build identifier
├── tests/
│   ├── static/app.test.mjs     # Node.js tests: structure, author, version consistency
│   └── e2e/portal.spec.mjs     # Playwright browser tests (local or live site)
├── terraform/
│   ├── bootstrap/              # run once: state bucket, GitHub OIDC provider, IAM role
│   └── website/                # S3 website bucket, hosting config, policy, tags, outputs
├── scripts/
│   ├── serve.mjs               # local web server for testing
│   └── bump-version.mjs        # updates version/build ID everywhere
├── .github/workflows/pipeline.yml   # CI/CD pipeline
├── docs/screenshots/           # evidence for the report
├── playwright.config.mjs
├── package.json
├── .htmlvalidate.json
└── .gitignore                  # keeps state files, tfvars and secrets out of Git
```

## Run locally

```bash
npm install
npx playwright install chromium
npm start                 # http://127.0.0.1:8080
npm test                  # HTML validation + static tests + browser tests
```

## Deploy infrastructure (first time)

```bash
cd terraform/bootstrap
cp terraform.tfvars.example terraform.tfvars   # edit values
terraform init && terraform apply
# copy github_deploy_role_arn into GitHub > Settings > Variables > AWS_ROLE_ARN

cd ../website
terraform init && terraform apply
aws s3 sync ../../app s3://$(terraform output -raw bucket_name) --delete
```

## Release a change

```bash
git checkout -b feature/my-change
# edit app/index.html
npm run bump -- 1.1.0 2026.12.20-002 "Describe the change"
npm test
git commit -am "Describe the change" && git push -u origin feature/my-change
# open a Pull Request, wait for green checks, merge -> pipeline deploys automatically
```

## Pipeline

| Job | When | What it does |
|---|---|---|
| App - validate and test | every push / PR | `html-validate`, Node static tests, Playwright E2E tests |
| Terraform - format and validate | every push / PR | `terraform fmt -check`, `init -backend=false`, `validate` |
| Deploy to AWS | push to `main` after both CI jobs pass | OIDC login, `terraform plan` + `apply`, `aws s3 sync` |
| Verify live website | after deploy | checks HTTP 200 + live build ID, E2E tests on live site |

A failed check stops the pipeline, so the deploy job is skipped and the live site keeps the last good version.

## Security
* No AWS access keys stored in GitHub: short-lived credentials through OIDC.
* The IAM role trusts only this repository's `main` branch / `production` environment.
* The role can only manage the website bucket and the state file.
* Terraform state is remote, encrypted, versioned and private; `*.tfstate` is git-ignored.

© 2026 BYAKATONDA ISHMAEL, MAY24/BCS/4377U
