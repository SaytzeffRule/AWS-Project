# 🚀 AWS SETUP GUIDE - AWS Academy (Learner Lab)

## ⚠️ IMPORTANT: AWS ACADEMY LEARNER LAB

This guide is optimized for **AWS Academy (Learner Lab)** with limited services available.

**Allowed Services:**
- ✅ EC2 (compute)
- ✅ S3 (storage)
- ✅ DynamoDB (database)
- ✅ Basic IAM (access control)

**NOT Available (do not use):**
- ❌ Lambda
- ❌ API Gateway
- ❌ CloudFront
- ❌ Route 53
- ❌ Advanced networking

---

## Configuration Details
- **Region**: ap-south-1 (Mumbai)
- **S3 Bucket**: akshit-file-storage-app
- **DynamoDB Table**: Files
- **EC2 Instance Type**: t2.micro
- **Frontend**: S3 static hosting (no CloudFront)
- **Backend**: EC2 with public IP
- **Authentication**: AWS CLI with credentials file

---

## 📋 STEP 1: SETUP AWS CREDENTIALS (AWS Academy)

### 1.1 Get AWS Learner Lab Credentials

1. Go to your **AWS Academy Dashboard**
2. Click **Learner Lab** course
3. Click **Launch Lab** (wait for green "Ready")
4. Click **AWS Console** (opens AWS console)
5. **⚠️ Look for the credentials in the Learner Lab interface:**
   - AWS Access Key ID
   - AWS Secret Access Key
   - AWS Session Token (⚠️ IMPORTANT - often forgotten!)

### 1.2 Configure AWS Credentials Locally

**For Windows PowerShell:**

```powershell
# Set environment variables (temporary - session only)
$env:AWS_ACCESS_KEY_ID = "your-access-key-id"
$env:AWS_SECRET_ACCESS_KEY = "your-secret-access-key"
$env:AWS_SESSION_TOKEN = "your-session-token"  # ⚠️ CRITICAL for Learner Lab!
$env:AWS_DEFAULT_REGION = "ap-south-1"

# Verify it worked
aws sts get-caller-identity
```

**For Persistent Storage (recommended):**

Create file: `C:\Users\<YourUsername>\.aws\credentials`

```ini
[default]
aws_access_key_id = your-access-key-id
aws_secret_access_key = your-secret-access-key
aws_session_token = your-session-token
region = ap-south-1
```

### 1.3 Test AWS Access

```bash
# Verify credentials work
aws sts get-caller-identity

# Expected output (shows your account)
# {
#   "UserId": "AIDAI...",
#   "Account": "123456789012",
#   "Arn": "arn:aws:iam::123456789012:user/..."
# }

# List S3 buckets
aws s3 ls
```

⚠️ **Important Note:** AWS Academy sessions expire! You may need to reconfigure credentials periodically.

---

## 🪣 STEP 2: CREATE S3 BUCKET

### 2.1 Create Bucket via AWS Console
1. Go to **AWS Console** → **S3** → **Create Bucket**
2. **Bucket Name**: `akshit-file-storage-app` (must be globally unique)
3. **Region**: ap-south-1
4. **Block Public Access**: ✅ Keep all blocked (for security)
5. **Create Bucket**

### 2.2 Create Bucket via AWS CLI (Alternative)
```bash
aws s3api create-bucket \
  --bucket akshit-file-storage-app \
  --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1
```

### 2.3 Configure CORS for S3 Bucket
This allows your frontend to upload files directly to S3 (optional).

```bash
# Create cors.json file
cat > cors.json << 'EOF'
{
  "CORSRules": [
    {
      "AllowedOrigins": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}
EOF

# Apply CORS configuration
aws s3api put-bucket-cors \
  --bucket akshit-file-storage-app \
  --cors-configuration file://cors.json \
  --region ap-south-1
```

### 2.4 Enable Versioning (Optional but recommended)
```bash
aws s3api put-bucket-versioning \
  --bucket akshit-file-storage-app \
  --versioning-configuration Status=Enabled
```

---

## 🗄️ STEP 3: CREATE DYNAMODB TABLE

### 3.1 Create Table via AWS Console
1. Go to **AWS Console** → **DynamoDB** → **Create Table**
2. **Table Name**: `Files`
3. **Partition Key**: `fileId` (String)
4. **Sort Key**: `uploadedAt` (Number)
5. **Billing Mode**: PAY_PER_REQUEST (on-demand, good for variable traffic)
6. **Create Table**

### 3.2 Create Table via AWS CLI
```bash
aws dynamodb create-table \
  --table-name Files \
  --attribute-definitions \
    AttributeName=fileId,AttributeType=S \
    AttributeName=uploadedAt,AttributeType=N \
  --key-schema \
    AttributeName=fileId,KeyType=HASH \
    AttributeName=uploadedAt,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```

### 3.3 Verify DynamoDB Table Created

```bash
# Check table status
aws dynamodb describe-table --table-name Files --region ap-south-1

# Wait for table to be ACTIVE (shows "TableStatus": "ACTIVE")
aws dynamodb wait table-exists --table-name Files --region ap-south-1
```

### 3.4 Optional: Global Secondary Index (Skip if using single user)

⚠️ **For AWS Academy**: GSI creation may be restricted. Skip this if you get permission errors.

```bash
# Only run this if you need multi-user support (not required for this project)
# If it fails, it's OK - continue without GSI

aws dynamodb update-table \
  --table-name Files \
  --attribute-definitions AttributeName=userId,AttributeType=S \
  --global-secondary-indexes \
    "IndexName=UserIdIndex,KeySchema=[{AttributeName=userId,KeyType=HASH},{AttributeName=uploadedAt,KeyType=RANGE}],Projection={ProjectionType=ALL},BillingMode=PAY_PER_REQUEST" \
  --region ap-south-1 || echo "GSI creation skipped (permissions or service limit)"
```

---

## 🔐 STEP 4: IAM SETUP (AWS Academy Simplified)

⚠️ **AWS Academy Note:** IAM is limited in Learner Lab. You typically already have permissions through your default IAM user/role.

### 4.1 Using Default IAM User (Recommended for Academy)

For AWS Academy, your default user usually has S3 and DynamoDB permissions already. Skip IAM role creation and use your credentials directly.

**Verify your permissions:**

```bash
# Test S3 access
aws s3 ls

# Test DynamoDB access
aws dynamodb list-tables --region ap-south-1

# If both work, you're good! ✅
```

### 4.2 Create IAM Role for EC2 (Optional - if permissions needed)

**⚠️ Only attempt this if Step 4.1 fails:**

```bash
# Create simple trust policy for EC2
cat > trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ec2.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Create role (may fail in AWS Academy - that's OK)
aws iam create-role \
  --role-name FileStorageAppRole \
  --assume-role-policy-document file://trust-policy.json 2>&1 || echo "Role creation failed - use default permissions"
```

### 4.3 If Role Creation Fails

Don't worry! In AWS Academy:
- Your default IAM user has basic permissions
- EC2 instances can use default credentials
- Continue with Step 5 (EC2 setup)

---

## 🖥️ STEP 5: LAUNCH EC2 INSTANCE (AWS Academy)

### 5.1 Launch EC2 Instance via AWS Console (Recommended)

1. Go to **AWS Console** → **EC2** → **Instances** → **Launch Instances**
2. **Name**: `file-storage-backend`
3. **AMI**: Amazon Linux 2 (or Ubuntu 22.04 LTS)
4. **Instance Type**: **t2.micro** (Free tier)
5. **Key Pair**: 
   - Click "Create new key pair"
   - Name: `file-storage-key`
   - Type: RSA
   - Format: .pem (for Mac/Linux) or .ppk (for Windows PuTTY)
   - ✅ **Download and save the key file safely**

6. **Network Settings**:
   - VPC: Default
   - Subnet: Default
   - Auto-assign public IP: **✅ Enable**
   - Firewall (security group): Create security group

7. **Security Group Name**: `file-storage-sg`
   - Allow SSH (22) from Anywhere (0.0.0.0/0)
   - Allow HTTP (80) from Anywhere
   - Allow Custom TCP (5000) from Anywhere (backend port)
   - Allow HTTPS (443) from Anywhere

8. **Storage**: Default (8 GB)
9. **Advanced Details**: Leave default (no IAM role needed for Academy)
10. **Launch Instance**

✅ **Once launched**, note the **Public IPv4 address** (e.g., `54.123.45.67`)

### 5.2 Simpler: Launch via AWS CLI

```bash
# For AWS Academy Learner Lab, use AWS CLI
# Create security group
aws ec2 create-security-group \
  --group-name file-storage-sg \
  --description "File storage backend security group" \
  --region ap-south-1

# Get SG ID
SG_ID=$(aws ec2 describe-security-groups \
  --filters Name=group-name,Values=file-storage-sg \
  --query 'SecurityGroups[0].GroupId' \
  --output text \
  --region ap-south-1)

# Add inbound rules
aws ec2 authorize-security-group-ingress \
  --group-id $SG_ID \
  --protocol tcp --port 22 --cidr 0.0.0.0/0 --region ap-south-1

aws ec2 authorize-security-group-ingress \
  --group-id $SG_ID \
  --protocol tcp --port 5000 --cidr 0.0.0.0/0 --region ap-south-1

aws ec2 authorize-security-group-ingress \
  --group-id $SG_ID \
  --protocol tcp --port 80 --cidr 0.0.0.0/0 --region ap-south-1

# Launch instance (replace KEY_PAIR_NAME with your key pair)
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t2.micro \
  --key-name file-storage-key \
  --security-group-ids $SG_ID \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=file-storage-backend}]' \
  --region ap-south-1

# Get public IP
aws ec2 describe-instances \
  --region ap-south-1 \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text
```

### 5.3 Connect to EC2 Instance

**On Windows (PowerShell):**
```powershell
# Convert .pem to .ppk if needed for PuTTY
# Or use Windows 10+ built-in SSH:

$KeyPath = "C:\path\to\file-storage-key.pem"
$PublicIP = "54.123.45.67"  # Replace with your EC2 IP

ssh -i $KeyPath ec2-user@$PublicIP
# Or ubuntu@$PublicIP if using Ubuntu AMI
```

**On Mac/Linux:**
```bash
chmod 400 ~/file-storage-key.pem
ssh -i ~/file-storage-key.pem ec2-user@54.123.45.67
# Or ubuntu@54.123.45.67 if using Ubuntu AMI
```

### 5.4 Setup Backend on EC2

Once logged in via SSH:

```bash
# Update system
sudo yum update -y  # For Amazon Linux
# sudo apt update && sudo apt upgrade -y  # For Ubuntu

# Install Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs  # For Amazon Linux
# sudo apt install -y nodejs  # For Ubuntu

# Install git
sudo yum install -y git  # For Amazon Linux
# sudo apt install -y git  # For Ubuntu

# Verify installations
node --version
npm --version

# Clone your backend repo (or upload files)
git clone https://github.com/your-username/your-repo.git
cd your-repo/backend

# Install dependencies
npm install

# Create .env file
nano .env
# Add your AWS credentials and config (see Step 6)
```

---

## 📝 STEP 6: ENVIRONMENT VARIABLES

### 6.1 Backend (.env) for AWS Academy

Create `.env` file in `backend/` folder:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# AWS Configuration (AWS Academy)
AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-app
AWS_DYNAMODB_TABLE=Files

# AWS Credentials (from Learner Lab)
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
AWS_SESSION_TOKEN=your-session-token

# File Upload Constraints
MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,docx

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# For Production on EC2
# FRONTEND_URL=http://54.123.45.67:3000
# Or S3 bucket URL if hosting frontend there
```

### 6.2 Frontend (.env.local) for AWS Academy

Create `.env.local` in `frontend/` folder:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Cloud File Storage

# For Production
# VITE_API_BASE_URL=http://54.123.45.67:5000/api
```

⚠️ **Important**: Replace IP address with your actual EC2 public IP

---

## ✅ VERIFICATION CHECKLIST

After setup, verify everything works:

```bash
# 1. Test AWS credentials
aws sts get-caller-identity

# 2. Verify S3 bucket exists
aws s3 ls | grep akshit-file-storage-app

# 3. Verify DynamoDB table exists
aws dynamodb describe-table --table-name Files --region ap-south-1

# 4. Verify EC2 instance is running
aws ec2 describe-instances \
  --region ap-south-1 \
  --query 'Reservations[0].Instances[0].State.Name' \
  --output text

# Expected: running
```

---

## 🚨 IMPORTANT REMINDERS FOR AWS ACADEMY

1. ⏰ **Sessions Expire**: Your AWS credentials expire after the lab session ends. You'll need to restart and reconfigure.

2. 🔐 **Keep Credentials Safe**: Never commit `.env` files or credentials to GitHub.

3. 💰 **No Billing**: AWS Academy is free, but has service limits.

4. 🛑 **Limited Services**: Only use EC2, S3, DynamoDB, and basic IAM. Don't use Lambda, CloudFront, or other advanced services.

5. 🆘 **Troubleshooting**: If commands fail, try using the AWS Console web interface instead of CLI.

---

## 🔗 USEFUL LINKS

- AWS Academy Dashboard: https://awsacademy.instructure.com/
- AWS Console: https://console.aws.amazon.com/
- S3 Documentation: https://docs.aws.amazon.com/s3/
- DynamoDB Documentation: https://docs.aws.amazon.com/dynamodb/
- EC2 Documentation: https://docs.aws.amazon.com/ec2/

---

## 📞 TROUBLESHOOTING

### AWS Academy Specific Issues

| Issue | Solution |
|-------|----------|
| "Credentials expired" | Restart Learner Lab, reconfigure credentials |
| "Permission denied" | Check if AWS Session Token is included in .env |
| "Service not available" | AWS Academy limits - use supported services only |
| "SSH connection refused" | Check security group port 22, EC2 is running, correct IP |
| "S3 bucket not found" | Verify bucket name is exactly: `akshit-file-storage-app` |
| "DynamoDB table not found" | Verify region is `ap-south-1` |

---

**✅ AWS Setup Complete! You're ready to start backend implementation.**

Next Step: Return to QUICKSTART.md and follow "Backend Setup & Run"
