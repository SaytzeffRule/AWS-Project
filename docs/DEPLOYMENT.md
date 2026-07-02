# 🚀 DEPLOYMENT GUIDE

Complete guide for deploying the Cloud File Storage application to production.

---

## 📋 PREREQUISITES

- AWS Account with resources created (S3, DynamoDB, EC2, IAM roles)
- AWS CLI configured locally
- Git installed
- SSH client for EC2 access
- Domain name (optional, can use EC2 public IP)

---

## 🌐 DEPLOYMENT ARCHITECTURE

```
┌─────────────────────────────────────────────────────┐
│  Frontend (React)                                   │
│  - Hosted on AWS S3 + CloudFront CDN               │
│  - Static files served globally                     │
└────────────────────┬────────────────────────────────┘
                     │ HTTPS API Calls
                     ▼
┌─────────────────────────────────────────────────────┐
│  Backend (Express)                                  │
│  - EC2 t2.micro instance                           │
│  - PM2 process manager                             │
│  - Nginx reverse proxy (optional)                  │
└────────────┬─────────────────────────┬──────────────┘
             │                         │
             ▼                         ▼
        AWS S3                   AWS DynamoDB
        (Files)                  (Metadata)
```

---

## 🔧 BACKEND DEPLOYMENT

### Step 1: Prepare Backend Code

```bash
# Navigate to backend directory
cd backend

# Install production dependencies only
npm install --production

# Create .env file for production
cat > .env << 'EOF'
PORT=5000
NODE_ENV=production

AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-app
AWS_DYNAMODB_TABLE=Files

MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,docx

FRONTEND_URL=https://your-cloudfront-url.cloudfront.net
PRESIGNED_URL_EXPIRY=3600
EOF

# NOTE: AWS credentials will be pulled from EC2 IAM role, no need to set them
```

### Step 2: Deploy to EC2

```bash
# 1. SSH into EC2 instance
ssh -i /path/to/your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP

# 2. Update system and install dependencies
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs npm

# 3. Install PM2 (process manager)
sudo npm install -g pm2

# 4. Clone your repository (or upload files)
# Option A: Clone from git
git clone https://github.com/your-username/cloud-file-storage.git
cd cloud-file-storage/backend

# Option B: Upload files via SCP
scp -i /path/to/key.pem -r backend/* ubuntu@YOUR_EC2_IP:/home/ubuntu/cloud-file-storage/backend/

# 5. Install dependencies
npm install --production

# 6. Start backend with PM2
pm2 start server.js --name "file-storage-api"

# 7. Configure PM2 to start on reboot
pm2 startup
pm2 save

# 8. Check if running
pm2 status
pm2 logs file-storage-api
```

### Step 3: Configure Nginx (Optional but Recommended)

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo tee /etc/nginx/sites-available/file-storage << 'EOF'
server {
    listen 80;
    server_name _;
    
    client_max_body_size 50M;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/file-storage /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx config
sudo nginx -t

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Step 4: Setup SSL (Optional but Recommended for Production)

```bash
# Install Certbot for free SSL
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate (requires domain)
sudo certbot certonly --nginx -d yourdomain.com

# Auto-renew SSL certificates
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## 🎨 FRONTEND DEPLOYMENT

### Step 1: Build Frontend

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create production .env
cat > .env.production << 'EOF'
VITE_API_BASE_URL=http://YOUR_EC2_PUBLIC_IP:5000/api
# Or if using domain:
# VITE_API_BASE_URL=https://api.yourdomain.com/api
VITE_APP_NAME=Cloud File Storage
EOF

# Build production bundle
npm run build

# Output: dist/ folder with optimized files
ls -la dist/
```

### Step 2: Deploy to S3 Static Hosting

```bash
# Install AWS CLI (if not already installed)
# Windows: https://aws.amazon.com/cli/

# Create S3 bucket for frontend (different from file storage bucket)
aws s3api create-bucket \
  --bucket cloud-file-storage-frontend \
  --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1

# Enable static website hosting
aws s3 website s3://cloud-file-storage-frontend \
  --index-document index.html \
  --error-document index.html

# Upload frontend build to S3
aws s3 sync dist/ s3://cloud-file-storage-frontend/ --delete

# Make files public (be careful with permissions)
aws s3api put-bucket-policy --bucket cloud-file-storage-frontend --policy '{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::cloud-file-storage-frontend/*"
    }
  ]
}'

# Get S3 website URL
aws s3api get-bucket-website --bucket cloud-file-storage-frontend
# Output: http://cloud-file-storage-frontend.s3-website.ap-south-1.amazonaws.com
```

### Step 3: Setup CloudFront CDN (Recommended)

```bash
# Create CloudFront distribution
# Via AWS Console:
# 1. CloudFront → Create Distribution
# 2. Origin: Select S3 bucket
# 3. Viewer Protocol Policy: Redirect HTTP to HTTPS
# 4. Default Root Object: index.html
# 5. Cache behaviors: 
#    - Path: /api/* → Do NOT cache
#    - Others: Cache for 1 day

# Or via CLI
aws cloudfront create-distribution --distribution-config fileb://cloudfront-config.json

# Get CloudFront domain
# Format: d123456abc.cloudfront.net
```

### Step 4: Update Backend CORS

Update backend `.env` with CloudFront URL:
```env
FRONTEND_URL=https://d123456abc.cloudfront.net
```

Restart backend:
```bash
ssh -i key.pem ubuntu@EC2_IP
pm2 restart file-storage-api
```

---

## 📊 MONITORING & LOGGING

### Backend Logs

```bash
# SSH into EC2
ssh -i key.pem ubuntu@EC2_IP

# View PM2 logs
pm2 logs file-storage-api

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# View system logs
sudo journalctl -u nginx -f
```

### CloudWatch Monitoring

```bash
# Monitor DynamoDB
aws dynamodb list-metrics \
  --namespace AWS/DynamoDB \
  --region ap-south-1

# Monitor S3
aws s3api get-bucket-metrics-configuration \
  --bucket akshit-file-storage-app \
  --id EntireBucket
```

---

## 🔒 SECURITY BEST PRACTICES

### Security Headers

Add to Nginx config:
```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
```

### Rate Limiting

Add to backend `server.js`:
```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per windowMs
  message: 'Too many requests, please try again later',
});

app.use('/api/', limiter);
```

### Backup Strategy

```bash
# Backup DynamoDB table daily
aws dynamodb create-backup \
  --table-name Files \
  --backup-name Files-$(date +%Y%m%d) \
  --region ap-south-1

# Enable versioning on S3 buckets
aws s3api put-bucket-versioning \
  --bucket akshit-file-storage-app \
  --versioning-configuration Status=Enabled

aws s3api put-bucket-versioning \
  --bucket cloud-file-storage-frontend \
  --versioning-configuration Status=Enabled
```

---

## 📈 SCALING CONSIDERATIONS

### Horizontal Scaling

```bash
# For backend:
# 1. Create AMI from current EC2 instance
# 2. Create load balancer (ELB/ALB)
# 3. Add multiple EC2 instances
# 4. Configure auto-scaling groups

# For frontend:
# - CloudFront already handles scaling
# - Add more CloudFront edge locations

# For database:
# - DynamoDB auto-scales (on-demand mode)
# - Add DynamoDB global tables for multi-region
```

### Performance Optimization

```bash
# Enable compression
sudo vim /etc/nginx/nginx.conf
# Add: gzip on; gzip_types text/plain application/json;

# Enable caching
# - CloudFront caching for frontend
# - Redis for backend caching (optional)

# Optimize database
# - DynamoDB indexes for common queries
# - Enable TTL for auto-cleanup
```

---

## 🧪 TESTING PRODUCTION DEPLOYMENT

```bash
# Test backend API
curl http://YOUR_EC2_IP:5000/health
# Expected: {"status":"ok",...}

# Test file upload
curl -X POST http://YOUR_EC2_IP:5000/api/files/upload \
  -F "file=@test.pdf"

# Test with CloudFront frontend
curl -I https://d123456abc.cloudfront.net/
# Expected: 200 OK

# Load testing
npm install -g artillery
artillery quick --count 100 --num 10 http://YOUR_EC2_IP:5000/api/files/list
```

---

## 📦 CI/CD PIPELINE (Optional)

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: SSH and deploy
        run: |
          mkdir -p ~/.ssh
          echo "${{ secrets.EC2_KEY }}" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          ssh -i ~/.ssh/id_rsa ubuntu@${{ secrets.EC2_IP }} 'cd cloud-file-storage/backend && git pull && npm install && pm2 restart file-storage-api'

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build and deploy
        run: |
          cd frontend
          npm install
          npm run build
          aws s3 sync dist/ s3://cloud-file-storage-frontend/ --delete
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

---

## 🆘 TROUBLESHOOTING

### Backend Won't Start
```bash
# Check logs
pm2 logs file-storage-api

# Check AWS credentials
echo $AWS_ACCESS_KEY_ID
# Should be set in EC2 IAM role

# Check ports
sudo netstat -tlnp | grep 5000

# Restart
pm2 restart file-storage-api
```

### CORS Errors
```bash
# Verify FRONTEND_URL in backend .env
# Check browser console for exact error
# Update backend .env
# Restart: pm2 restart file-storage-api
```

### S3 Upload Fails
```bash
# Check IAM role permissions
aws iam get-role --role-name FileStorageAppRole

# Test S3 access
aws s3 ls s3://akshit-file-storage-app/

# Check bucket policy
aws s3api get-bucket-policy --bucket akshit-file-storage-app
```

### Slow Performance
```bash
# Check DynamoDB metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ConsumedWriteCapacityUnits \
  --dimensions Name=TableName,Value=Files \
  --start-time 2025-04-01T00:00:00Z \
  --end-time 2025-04-22T00:00:00Z \
  --period 3600 \
  --statistics Sum

# Increase throughput if needed
# Switch to on-demand billing for variable traffic
```

---

## 📝 DEPLOYMENT CHECKLIST

- [ ] AWS resources created (S3, DynamoDB, EC2, IAM)
- [ ] EC2 instance configured with Node.js and PM2
- [ ] Backend .env configured with production values
- [ ] Backend deployed and running on EC2
- [ ] Frontend built successfully
- [ ] Frontend deployed to S3
- [ ] CloudFront distribution created
- [ ] CORS configured in backend
- [ ] SSL certificates installed (optional but recommended)
- [ ] Monitoring and logging setup
- [ ] Backup strategy implemented
- [ ] Security best practices applied
- [ ] End-to-end testing completed
- [ ] Documentation updated

---

**Deployment Complete! 🎉**

Your application is now live and ready for production use.

Monitor the logs regularly and set up alerts for any anomalies.

Good luck! 🚀
