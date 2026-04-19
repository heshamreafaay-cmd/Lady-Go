# SheDrive (أمان) - Cloud Deployment & Operational Guide

## 1. Prerequisites
- AWS Account (Frankfurt Region: `eu-central-1`)
- Domain Name (e.g., `shedrive.app`)
- SSL Certificate (AWS Certificate Manager)

## 2. Infrastructure Setup (Step-by-Step)

### Step 1: Network (VPC)
- Create a VPC with Public and Private subnets.
- Provision an Internet Gateway and a NAT Gateway.

### Step 2: Database (RDS)
- Deploy **Amazon RDS for PostgreSQL**.
- Version: 14.x or higher.
- Multi-AZ: Enabled for production.
- Security Group: Allow port 5432 only from the App Server.

### Step 3: Compute (ECS/Fargate)
- Create an **Amazon ECS Cluster**.
- Define Task Definition using the `Dockerfile` from the repo.
- Configure Auto-scaling: Triggered by CPU (>70%) or Memory usage.

### Step 4: Storage (S3)
- Create S3 Bucket `shedrive-assets` for document uploads.
- Create S3 Bucket `shedrive-backups` for daily database snapshots.
- Policy: Lifecycle rule to delete `face_scans` after 30 days.

### Step 5: CDN (CloudFront)
- Set up CloudFront to serve static assets and `dist/` folder for the Admin Panel.
- Origin: S3 Static Website Hosting.

## 3. Deployment (CI/CD)
- Ensure all secrets (`AWS_ACCESS_KEY`, `FIREBASE_KEY`) are in GitHub Secrets.
- Merge code to `main` branch.
- GitHub Actions will automatically:
  1. Build Docker image.
  2. Push to ECR.
  3. Update ECS Service with Zero-downtime (Rolling update).

## 4. Post-Deployment Verification
1. Check `/api/health` status.
2. Verify SSL (HTTPS).
3. Test a mock ride flow in the production environment.
