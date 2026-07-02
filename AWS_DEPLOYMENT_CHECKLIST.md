# ☁️ AWS DEPLOYMENT CHECKLIST
## Complete AWS Setup for CloudVault (Free Tier Safe)

---

## 📋 PRE-DEPLOYMENT CHECKLIST

### Local Testing Complete?
- [ ] Frontend runs at http://localhost:5173 without errors
- [ ] Backend runs at http://localhost:5000 without errors
- [ ] File upload works (or errors gracefully without AWS)
- [ ] All icon imports fixed
- [ ] CSS loads properly with Tailwind
- [ ] No console errors in browser

### AWS Account Ready?
- [ ] AWS Account created with Free Tier
- [ ] Logged into AWS Console
- [ ] Region set to: **ap-south-1 (Mumbai)**
- [ ] Billing alerts configured

---

## PHASE 1: AWS INFRASTRUCTURE (40 min)

### Step 1.1: Create S3 Buckets (10 min)

#### Bucket 1: File Storage

1. Go to **S3 Console**
2. Click **Create bucket**
3. **Name:** `akshit-file-storage-files`
4. **Region:** `ap-south-1`
5. **Block Public Access:** KEEP BLOCKED (backend only)
6. **Versioning:** Enable (optional, for safety)
7. **Create Bucket**

**Verify:**
```bash
aws s3 ls s3://akshit-file-storage-files --region ap-south-1
```

#### Bucket 2: Frontend Hosting (Optional - for S3 static website)

1. Create bucket: `akshit-file-storage-app`
2. **Block Public Access:** UNCHECK ✅ (need public for frontend)
3. **Static Website Hosting:**
   - Enable
   - Index document: `index.html`
   - Error: `index.html`
4. **Bucket Policy:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::akshit-file-storage-app/*"
    }
  ]
}
```

### Step 1.2: Create DynamoDB Table (10 min)

1. Go to **DynamoDB Console**
2. Click **Create table**
3. **Name:** `Files`
4. **Primary Key:** `fileId` (String)
5. **Sort Key:** `uploadedAt` (Number)
6. **Billing:** `Pay-per-request` ✅ (Free Tier safe!)
7. **Create**

**Wait for table to be ACTIVE**

**Verify:**
```bash
aws dynamodb describe-table \
  --table-name Files \
  --region ap-south-1
```

### Step 1.3: Create IAM User for Local Development (10 min)

⚠️ **ONLY for local testing. NOT for production!**

1. Go to **IAM Console → Users**
2. Click **Create user**
3. **Name:** `cloudvault-dev`
4. **Permissions:** Select policies
   - `AmazonS3FullAccess`
   - `AmazonDynamoDBFullAccess`
5. **Create user**
6. **Security credentials tab → Create access key**
7. **Copy credentials and save safely!** (You won't see again)

**Add to backend/.env:**

```env
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

**IMPORTANT:** Never commit `.env` to Git!

### Step 1.4: Create EC2 Instance (10 min)

1. Go to **EC2 Console → Instances**
2. Click **Launch instance**
3. **Name:** `CloudVault-Backend`
4. **AMI:** `Ubuntu Server 22.04 LTS`
5. **Instance type:** `t2.micro` ✅ (Free Tier)
6. **Key pair:**
   - Create new: `cloudvault-key`
   - Format: `.pem`
   - **DOWNLOAD immediately!**
7. **Network:** Default VPC
8. **Security Group - Inbound Rules:**
   ```
   SSH      Port 22   Source: YOUR_IP_ONLY
   HTTP     Port 80   Source: 0.0.0.0/0
   HTTPS    Port 443  Source: 0.0.0.0/0
   Custom   Port 5000 Source: 0.0.0.0/0
   ```
9. **Storage:** 8GB gp2 (default)
10. **Launch**

**After launch, note the Public IP address**

---

## PHASE 2: DEPLOY BACKEND TO EC2 (30 min)

### Step 2.1: SSH into EC2

```bash
# Make key readable
chmod 600 cloudvault-key.pem

# Connect
ssh -i cloudvault-key.pem ubuntu@<PUBLIC_IP>
```

### Step 2.2: Install Node.js

```bash
# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs git

# Verify
node --version  # Should be v18.x.x
npm --version   # Should be 8.x.x or higher
```

### Step 2.3: Clone & Deploy Backend

```bash
# Clone your repository
git clone <your-github-repo-url>
cd cloud-file-storage/backend

# Install dependencies
npm install

# Create .env (WITHOUT credentials - use IAM role!)
cat > .env << EOF
PORT=5000
NODE_ENV=production
AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-files
AWS_DYNAMODB_TABLE=Files
FRONTEND_URL=http://localhost:3000
MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,jpeg,docx
PRESIGNED_URL_EXPIRY=3600
EOF

# Test
npm start
# Should show: 🚀 Server running on http://localhost:5000
```

### Step 2.4: Setup Process Manager (PM2)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start backend with PM2
pm2 start server.js --name "cloudvault-api"

# Startup on reboot
pm2 startup
pm2 save

# View logs
pm2 logs cloudvault-api

# Monitor
pm2 monit
```

### Step 2.5: Verify Backend is Running

From your local machine:

```bash
curl http://<PUBLIC_IP>:5000/health
# Should return: { "status": "ok", ... }
```

---

## PHASE 3: ATTACH IAM ROLE TO EC2 (10 min)

⚠️ **CRITICAL: Use this instead of hardcoded credentials!**

### Step 3.1: Create IAM Role

1. Go to **IAM Console → Roles**
2. Click **Create role**
3. **Use case:** EC2
4. **Permissions:** Search and add:
   - `AmazonS3FullAccess`
   - `AmazonDynamoDBFullAccess`
   - `CloudWatchAgentServerPolicy`
5. **Role name:** `CloudVault-EC2-Role`
6. **Create**

### Step 3.2: Attach Role to EC2

1. Go to **EC2 Console → Instances**
2. Select your instance
3. **Security → Modify IAM role**
4. Select: `CloudVault-EC2-Role`
5. **Update IAM role**

### Step 3.3: Remove Credentials from .env

SSH into EC2 and edit `.env`:

```bash
# Remove these lines (EC2 IAM role handles it automatically)
# AWS_ACCESS_KEY_ID=...
# AWS_SECRET_ACCESS_KEY=...

# Restart backend
pm2 restart cloudvault-api
```

✅ **Backend now has secure AWS access through IAM role!**

---

## PHASE 4: CLOUDFRONT CDN (15 min)

### Step 4.1: Build Frontend

```bash
cd frontend
npm run build
# Creates dist/ folder
```

### Step 4.2: Upload to S3

```bash
aws s3 sync dist/ s3://akshit-file-storage-app/ --delete
```

### Step 4.3: Create CloudFront Distribution

1. Go to **CloudFront Console**
2. Click **Create distribution**
3. **Origin domain:** `akshit-file-storage-app.s3.ap-south-1.amazonaws.com`
4. **Origin access:** Create new (blocks direct S3 access)
5. **Cache policy:** CachingOptimized
6. **Default root object:** `index.html`
7. **Add custom error response:**
   - 404 → `/index.html` (for React Router)
8. **Create**

**Wait 5-10 minutes for deployment**

✅ **Frontend now at:** `https://d1a2b3c4.cloudfront.net`

---

## PHASE 5: CLOUDWATCH MONITORING (20 min)

### Step 5.1: Install CloudWatch Agent on EC2

SSH into EC2:

```bash
# Download agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb

# Install
sudo dpkg -i -E ./amazon-cloudwatch-agent.deb
```

### Step 5.2: Configure CloudWatch

Create config file:

```bash
sudo nano /opt/aws/amazon-cloudwatch-agent/etc/config.json
```

Paste:

```json
{
  "metrics": {
    "namespace": "CloudVault",
    "metrics_collected": {
      "cpu": {
        "measurement": [{"name": "cpu_usage_idle"}],
        "metrics_collection_interval": 60
      },
      "mem": {
        "measurement": [{"name": "mem_used_percent"}],
        "metrics_collection_interval": 60
      }
    }
  },
  "logs": {
    "logs_collected": {
      "files": {
        "collect_list": [
          {
            "file_path": "/var/log/syslog",
            "log_group_name": "/aws/ec2/cloudvault",
            "log_stream_name": "system-logs"
          }
        ]
      }
    }
  }
}
```

### Step 5.3: Start Agent

```bash
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config -m ec2 -s -c file:/opt/aws/amazon-cloudwatch-agent/etc/config.json
```

✅ **Logs now in CloudWatch Console → Log Groups → `/aws/ec2/cloudvault`**

---

## PHASE 6: S3 LIFECYCLE RULES (5 min)

### Auto-delete files after 30 days

1. Go to **S3 Console → akshit-file-storage-files**
2. **Management → Lifecycle rules**
3. **Create rule:**
   - Name: `DeleteOldFiles`
   - Scope: Apply to all objects
   - Actions: Expire current versions
   - Days: `30`
4. **Create rule**

✅ **Old files auto-deleted after 30 days (saves costs)**

---

## VERIFICATION CHECKLIST

- [ ] Backend running on EC2 (curl `/health` works)
- [ ] Frontend accessible via CloudFront
- [ ] File upload works (creates S3 object + DynamoDB item)
- [ ] File list shows uploaded files
- [ ] File download works (presigned URL)
- [ ] CloudWatch logs visible in console
- [ ] IAM role attached to EC2 (no hardcoded credentials)
- [ ] S3 lifecycle rule active

---

## 💰 COST ESTIMATE (Free Tier)

| Service | Monthly Limit | Your Usage | Cost |
|---------|---------------|-----------|------|
| EC2 (t2.micro) | 750h | ~730h | $0 |
| S3 Storage | 5GB | ~1GB | $0 |
| S3 Requests | 20k PUT/COPY | ~100 | $0 |
| DynamoDB | On-demand | ~50 units | $0 |
| CloudFront | 1GB egress | ~100MB | $0 |
| CloudWatch | 5GB logs | ~500MB | $0 |
| **TOTAL** | | | **$0** ✅ |

**Note:** Charges only if you exceed Free Tier limits!

---

## 🚨 TROUBLESHOOTING

### Backend won't start
```bash
# Check logs
pm2 logs cloudvault-api

# Restart
pm2 restart cloudvault-api

# Check port conflict
sudo lsof -i :5000
```

### File upload fails
```bash
# Verify S3 bucket exists
aws s3 ls s3://akshit-file-storage-files

# Verify DynamoDB table
aws dynamodb describe-table --table-name Files
```

### Frontend shows API errors
```bash
# Check backend is accessible
curl http://<EC2_IP>:5000/health

# Update frontend API URL
# frontend/.env → VITE_API_BASE_URL=http://<EC2_IP>:5000/api
```

---

## ✨ DEPLOYMENT COMPLETE!

Your CloudVault application is now:
- ✅ Deployed on AWS
- ✅ Using managed services (S3, DynamoDB, CloudFront)
- ✅ Monitored with CloudWatch
- ✅ Secured with IAM roles
- ✅ Costing $0/month (Free Tier)

---

**Next:** Configure domain name (Route53) and SSL certificate (ACM) for production!
