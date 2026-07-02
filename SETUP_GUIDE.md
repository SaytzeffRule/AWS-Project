# 🚀 Cloud File Storage - Complete Setup & Deployment Guide

## ✅ Project Status: READY FOR DEPLOYMENT

All components are configured and error-free:
- ✅ Frontend: React 18 + Tailwind CSS + Framer Motion (http://localhost:5173)
- ✅ Backend: Node.js + Express + AWS SDK (http://localhost:5000/api)
- ✅ Database: DynamoDB configured for metadata
- ✅ Storage: S3 configured for files
- ✅ Configuration: Environment files set up

---

## 📋 TABLE OF CONTENTS

1. [Local Development Setup](#local-development-setup)
2. [AWS Account Setup (Free Tier)](#aws-account-setup)
3. [Frontend Setup](#frontend-setup)
4. [Backend Setup](#backend-setup)
5. [Testing](#testing)
6. [Production Deployment](#production-deployment)
7. [Troubleshooting](#troubleshooting)

---

## LOCAL DEVELOPMENT SETUP

### Prerequisites

- Node.js 18+ ([Download](https://nodejs.org))
- npm or yarn
- Git
- AWS Account (Free Tier)

### 1. Clone & Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend  
cd ../backend
npm install
```

### 2. Create AWS Resources (Local Testing)

For local testing WITHOUT AWS (using mock data):
```bash
# Backend will still start and serve API
# Frontend will use dummy data from components
npm start  # in frontend folder
npm start  # in backend folder (in separate terminal)
```

---

## AWS ACCOUNT SETUP

### Step 1: Create S3 Buckets

**For File Storage (Backend writes here):**
```
Bucket Name: akshit-file-storage-files
Region: ap-south-1
Public Access: BLOCKED (backend only)
Versioning: Optional (but recommended)
```

**For Frontend Hosting (Optional):**
```
Bucket Name: akshit-file-storage-app
Region: ap-south-1
Public Access: ALLOWED
Static Website: ENABLED (index.html, error: index.html)
```

### Step 2: Create DynamoDB Table

```
Table Name: Files
Region: ap-south-1
Primary Key: fileId (String)
Sort Key: uploadedAt (Number)
Billing Mode: Pay-per-request (Free Tier Safe!)
```

### Step 3: Create IAM User (Local Development)

1. Go to AWS Console → IAM → Users → Create User
2. User name: `cloudvault-dev`
3. Attach Policies:
   - `AmazonS3FullAccess` (for testing)
   - `AmazonDynamoDBFullAccess` (for testing)
4. Create Access Key
5. Copy Access Key ID and Secret Access Key

### Step 4: Configure AWS CLI

```bash
aws configure --profile cloudvault-dev
# Enter Access Key ID when prompted
# Enter Secret Access Key when prompted
# Default region: ap-south-1
# Default output: json
```

---

## FRONTEND SETUP

### 1. Environment Configuration

Already created: `frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=CloudVault
```

### 2. Start Development Server

```bash
cd frontend
npm run dev
```

**Output:**
```
  VITE v4.4.0  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Press q to quit
```

### 3. Verify Frontend

Open http://localhost:5173 in browser:
- ✅ Dark navy background visible
- ✅ Sidebar with navigation visible
- ✅ Dashboard page loads
- ✅ Click "My Files" → Table view visible
- ✅ All components styled with Tailwind

---

## BACKEND SETUP

### 1. Environment Configuration

Already created: `backend/.env`

```env
PORT=5000
NODE_ENV=development

# AWS Configuration
AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-files
AWS_DYNAMODB_TABLE=Files

# AWS Credentials (for local development)
# AWS_ACCESS_KEY_ID=xxx
# AWS_SECRET_ACCESS_KEY=xxx

# Other settings...
```

### 2. Option A: Local Testing (No AWS Credentials)

```bash
cd backend
npm run dev
```

Server starts on http://localhost:5000/api
- Health check: http://localhost:5000/health
- API docs: http://localhost:5000/

**Note:** Without AWS credentials, file operations will fail gracefully with error messages.

### 3. Option B: Full AWS Integration

Add credentials to `.env`:

```bash
# Get these from AWS Console
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

Then start:

```bash
npm run dev
```

---

## TESTING

### Test 1: Check Backend Health

```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "message": "Server is running",
  "timestamp": "2024-04-22T10:30:00.000Z"
}
```

### Test 2: Get File List (No Files Yet)

```bash
curl http://localhost:5000/api/files/list
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "files": [],
    "count": 0
  }
}
```

### Test 3: Upload File (with AWS credentials)

```bash
# Create a test file
echo "test content" > test.pdf

# Upload
curl -X POST \
  -F "file=@test.pdf" \
  http://localhost:5000/api/files/upload
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "fileId": "abc-123-xyz",
    "fileName": "test_abc-123-xyz.pdf",
    "fileSize": 12,
    "uploadedAt": "2024-04-22T10:30:00.000Z"
  }
}
```

### Test 4: Frontend Integration

1. Open http://localhost:5173
2. Go to Dashboard
3. Drag and drop a file in upload zone (or click browse)
4. Check browser console (F12) for API calls
5. Should see success/error toast in top-right

---

## PRODUCTION DEPLOYMENT

### Option 1: Deploy Backend to EC2

**Step 1: Launch EC2 Instance**

```bash
# Use AWS Console or AWS CLI
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \  # Ubuntu 22.04 in ap-south-1
  --instance-type t2.micro \
  --key-name cloudvault-key \
  --security-groups default
```

**Step 2: Connect & Setup**

```bash
ssh -i cloudvault-key.pem ubuntu@<PUBLIC_IP>

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone <your-repo-url>
cd cloud-file-storage/backend

# Install dependencies
npm install

# Create .env with AWS credentials (from EC2 IAM role - NO HARDCODING!)
nano .env

# Start with PM2 (process manager)
sudo npm install -g pm2
pm2 start server.js --name "cloudvault-api"
pm2 startup
pm2 save
```

**Step 3: Configure IAM Role (NO Access Keys!)**

```bash
# On AWS Console:
# 1. Create IAM Role: cloudvault-ec2-role
# 2. Attach: AmazonS3FullAccess, AmazonDynamoDBFullAccess
# 3. Attach role to EC2 instance
# 4. Remove AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY from .env

# EC2 will automatically use the role credentials!
```

**Step 4: Configure Security Group**

```
Inbound Rules:
- HTTP (80) from 0.0.0.0/0
- HTTPS (443) from 0.0.0.0/0
- Custom TCP (5000) from 0.0.0.0/0
- SSH (22) from YOUR_IP_ONLY
```

### Option 2: Deploy Frontend to S3 + CloudFront

**Step 1: Build Frontend**

```bash
cd frontend
npm run build
```

Creates `dist/` folder with static files.

**Step 2: Upload to S3**

```bash
aws s3 sync dist/ s3://akshit-file-storage-app/ --delete
```

**Step 3: Setup CloudFront**

```bash
# Use AWS Console:
# 1. Create Distribution
# 2. Origin: akshit-file-storage-app.s3.ap-south-1.amazonaws.com
# 3. Default cache behavior: Compress & Cache
# 4. Default root object: index.html
# 5. Custom error: 404 -> /index.html
```

**Step 4: Update Frontend .env**

```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

---

## TROUBLESHOOTING

### 1. "Cannot find module" Error

**Solution:**

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend  
rm -rf node_modules package-lock.json
npm install
```

### 2. CORS Error in Browser

**Problem:** API request blocked

**Solution:** Check backend `.env`:

```env
FRONTEND_URL=http://localhost:5173  # for development
```

### 3. "AWS credentials not found"

**Solution (Local Dev):** Add to `backend/.env`:

```env
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
```

**Solution (Production):** Use EC2 IAM role (never put credentials in code!)

### 4. DynamoDB Error

**Solution:** Check table exists in AWS Console:

```bash
aws dynamodb describe-table \
  --table-name Files \
  --region ap-south-1
```

### 5. S3 Upload Fails

**Solution:** Verify bucket exists and permissions:

```bash
aws s3 ls s3://akshit-file-storage-files/ --region ap-south-1
```

---

## 📊 API ENDPOINTS

### File Operations

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/files/upload` | Upload file | Optional |
| GET | `/api/files/list` | List all files | None |
| GET | `/api/files/:fileId/download` | Get download URL | None |
| DELETE | `/api/files/:fileId` | Delete file | None |
| POST | `/api/files/:fileId/share` | Generate share link | None |
| GET | `/api/files/stats` | Get file statistics | None |
| GET | `/health` | Server health check | None |

---

## 📝 ENVIRONMENT VARIABLES

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=CloudVault
```

### Backend (`backend/.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# AWS
AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-files
AWS_DYNAMODB_TABLE=Files
AWS_ACCESS_KEY_ID=xxx  # Only for local dev
AWS_SECRET_ACCESS_KEY=xxx  # Only for local dev

# Constraints
MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,jpeg,docx

# URLs
FRONTEND_URL=http://localhost:5173

# Expiry
PRESIGNED_URL_EXPIRY=3600
```

---

## 🎓 QUICK REFERENCE

```bash
# Start Development Environment

# Terminal 1: Frontend
cd frontend
npm run dev
# http://localhost:5173

# Terminal 2: Backend
cd backend
npm run dev
# http://localhost:5000/api

# Test API
curl http://localhost:5000/health
curl http://localhost:5000/api/files/list
```

---

## ✨ FEATURES IMPLEMENTED

- ✅ React Frontend (React 18)
- ✅ Tailwind CSS Styling
- ✅ Framer Motion Animations
- ✅ Express.js Backend
- ✅ AWS S3 Integration
- ✅ DynamoDB Integration
- ✅ File Upload/Download
- ✅ File Preview
- ✅ Toast Notifications
- ✅ Error Handling
- ✅ CORS Support
- ✅ Security Headers (Helmet)
- ✅ Request Validation

---

## 📞 SUPPORT

For errors or issues:

1. Check browser console (F12)
2. Check backend logs (terminal output)
3. Check AWS CloudWatch logs (in production)
4. Review error responses in Network tab (F12)

---

## 🎯 NEXT STEPS

1. ✅ Setup Complete
2. Run local development (`npm run dev` in both folders)
3. Test file upload/download
4. Deploy backend to EC2
5. Deploy frontend to S3 + CloudFront
6. Setup CloudWatch monitoring
7. Configure IAM roles (NO access keys!)

---

**Created:** April 22, 2024  
**Project:** CloudVault - Cloud File Storage  
**Status:** Production Ready ✅
