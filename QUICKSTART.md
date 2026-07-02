# ⚡ QUICK START GUIDE

Get the application running locally in 5 minutes!

---

## 📋 Prerequisites

Before you start, make sure you have:

- **Node.js 18+** - Download from https://nodejs.org/
- **npm** - Comes with Node.js
- **AWS Account** - https://aws.amazon.com/
- **AWS CLI** - https://aws.amazon.com/cli/
- **Git** (optional) - For version control

Verify installations:
```bash
node --version   # v18.x.x or higher
npm --version    # 9.x.x or higher
aws --version    # aws-cli/2.x.x
```

---

## 🔧 AWS Setup (First Time Only)

### Step 1: Create AWS Resources

Follow the detailed guide: [docs/AWS_SETUP.md](AWS_SETUP.md)

Quick checklist:
- [ ] Create S3 bucket: `akshit-file-storage-app`
- [ ] Create DynamoDB table: `Files` (with fileId + uploadedAt keys)
- [ ] Create IAM role with S3 + DynamoDB permissions
- [ ] Launch EC2 instance (t2.micro for testing)
- [ ] Configure AWS CLI locally

### Step 2: Configure AWS Credentials

```bash
# Configure AWS CLI (run this once)
aws configure

# You'll be prompted for:
# AWS Access Key ID: [paste your key]
# AWS Secret Access Key: [paste your secret]
# Default region name: ap-south-1
# Default output format: json

# Verify it worked
aws s3 ls
```

---

## 🚀 Backend Setup & Run

### Step 1: Install Dependencies

```bash
# Navigate to backend
cd backend

# Install all dependencies
npm install
```

### Step 2: Configure Environment

```bash
# Create .env file by copying the example
# Edit with your values

# For development (AWS CLI will auto-provide credentials):
cat > .env << 'EOF'
PORT=5000
NODE_ENV=development

AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-app
AWS_DYNAMODB_TABLE=Files

MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,docx

FRONTEND_URL=http://localhost:3000
PRESIGNED_URL_EXPIRY=3600
DYNAMODB_SCAN_LIMIT=100
EOF
```

### Step 3: Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# You should see:
# 🚀 Server running on http://localhost:5000
# 📁 AWS Region: ap-south-1
# 🪣 S3 Bucket: akshit-file-storage-app
# 📊 DynamoDB Table: Files
```

**🎉 Backend is running!** Press `Ctrl+C` to stop.

---

## 🎨 Frontend Setup & Run

### Step 1: Install Dependencies

In a **new terminal** window:

```bash
# Navigate to frontend
cd frontend

# Install all dependencies
npm install
```

### Step 2: Configure Environment

```bash
# Frontend .env is already configured
# But make sure it points to your backend

cat > .env.local << 'EOF'
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Cloud File Storage
EOF
```

### Step 3: Start Frontend Server

```bash
# Development mode
npm run dev

# You should see:
# VITE v4.4.9  ready in 234 ms
# 
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help

# The browser will open automatically!
```

**🎉 Frontend is running!** Open http://localhost:5173 in browser.

---

## 🧪 Test the Application

### Test 1: Upload a File

1. Click **Upload File** button (top right)
2. Drag & drop a PDF or image file
3. Click **Upload**
4. Watch the progress bar
5. File should appear in the list

### Test 2: Download a File

1. Find a file in the list
2. Click **Download** button
3. File should download to your computer

### Test 3: Preview a File

1. For image files, click **Preview**
2. Image opens in a modal
3. Close with X button

### Test 4: Search Files

1. Type in search box (top left)
2. Files filter in real-time
3. Clear search to see all files

### Test 5: Sort Files

1. Click "Date" dropdown
2. Change to "Name" or "Size"
3. Click "Descending" to change order
4. Files reorder instantly

### Test 6: Delete a File

1. Click **Delete** (trash icon)
2. Confirm deletion
3. File should disappear from list

### Test 7: Share a File

1. Click **Share** button
2. Share link copied to clipboard
3. You can paste it anywhere

---

## 📊 Check What's Working

### Verify Backend

```bash
# Check if backend is running
curl http://localhost:5000/health

# Expected response:
# {"status":"ok","message":"Server is running",...}

# List files
curl http://localhost:5000/api/files/list

# Expected: JSON array of files
```

### Verify S3

```bash
# List S3 bucket contents
aws s3 ls s3://akshit-file-storage-app/

# Should show uploaded files/folders
```

### Verify DynamoDB

```bash
# List items in DynamoDB table
aws dynamodb scan --table-name Files --region ap-south-1

# Should show file metadata items
```

### Verify Browser Console

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Upload a file and watch for errors
4. Go to **Network** tab
5. See all API requests and responses

---

## 🐛 Common Issues & Fixes

### Issue: Backend won't start
```bash
# Error: Port 5000 already in use
# Solution: Kill process using port 5000

# On Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# On Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### Issue: Frontend shows "API connection failed"
```bash
# Check if backend is running
curl http://localhost:5000/health

# Check .env.local in frontend
cat frontend/.env.local

# Make sure VITE_API_BASE_URL is correct
VITE_API_BASE_URL=http://localhost:5000/api
```

### Issue: Upload fails with "Access Denied"
```bash
# Check AWS credentials
aws sts get-caller-identity

# Check S3 bucket exists
aws s3 ls | grep akshit-file-storage-app

# Check IAM permissions
aws iam get-user
```

### Issue: "No files found" in DynamoDB
```bash
# DynamoDB table might not have items yet
# Try uploading a file first

# Scan table to see what's there
aws dynamodb scan --table-name Files --region ap-south-1
```

---

## 📁 Project Structure Quick Reference

```
cloud-file-storage/
├── backend/
│   ├── server.js              # Main Express app
│   ├── config/                # AWS & constants
│   ├── routes/                # API endpoints
│   ├── controllers/           # Route handlers
│   ├── services/              # Business logic
│   ├── middleware/            # Express middleware
│   ├── utils/                 # Helper functions
│   └── .env                   # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API integration
│   │   ├── utils/             # Helpers
│   │   ├── styles/            # CSS
│   │   └── App.jsx            # Main component
│   ├── index.html
│   └── vite.config.js
│
└── docs/
    ├── AWS_SETUP.md           # AWS resource setup
    ├── API_DOCUMENTATION.md   # API endpoints
    ├── DEPLOYMENT.md          # Production deployment
    └── VIVA_GUIDE.md          # Interview prep
```

---

## 🔑 Important Environment Variables

| Variable | Value | Purpose |
|----------|-------|---------|
| `PORT` | `5000` | Backend server port |
| `NODE_ENV` | `development` | Environment mode |
| `AWS_REGION` | `ap-south-1` | AWS region |
| `AWS_S3_BUCKET` | `akshit-file-storage-app` | S3 bucket name |
| `AWS_DYNAMODB_TABLE` | `Files` | DynamoDB table name |
| `MAX_FILE_SIZE` | `52428800` | 50MB in bytes |
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Backend API URL |

---

## 📝 Useful Commands

```bash
# Backend
npm run dev           # Start in development
npm start             # Start in production
npm test              # Run tests (if configured)

# Frontend
npm run dev           # Start dev server
npm run build         # Build for production
npm run preview       # Preview production build

# AWS CLI
aws s3 ls            # List all S3 buckets
aws dynamodb list-tables --region ap-south-1  # List DynamoDB tables
aws ec2 describe-instances --region ap-south-1  # List EC2 instances
```

---

## 🎯 Next Steps

1. **Test locally** - Make sure everything works
2. **Read docs** - Check AWS_SETUP.md for resource creation
3. **Deploy backend** - Follow DEPLOYMENT.md for EC2 setup
4. **Deploy frontend** - Upload to S3 + CloudFront
5. **Monitor & scale** - Watch logs and optimize

---

## 💬 Need Help?

1. **Check logs** - Look at console output
2. **Check docs** - Read AWS_SETUP.md and DEPLOYMENT.md
3. **Test endpoints** - Use curl or Postman
4. **Debug browser** - Open DevTools (F12)
5. **Check AWS console** - Verify resources exist

---

## 🎓 Learning Resources

- **AWS Documentation**: https://docs.aws.amazon.com/
- **Express.js Guide**: https://expressjs.com/
- **React Documentation**: https://react.dev/
- **Tailwind CSS**: https://tailwindcss.com/
- **Framer Motion**: https://www.framer.com/motion/

---

**You're all set! Happy coding! 🚀**

Let me know if you encounter any issues!
