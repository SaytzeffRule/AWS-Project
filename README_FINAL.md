# CloudVault - Cloud File Storage Platform

**A complete, production-ready file storage platform using React + Node.js + AWS (Free Tier Safe)**

![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![Frontend](https://img.shields.io/badge/Frontend-React%2018-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%2FExpress-green)
![AWS](https://img.shields.io/badge/Cloud-AWS-orange)
![Cost](https://img.shields.io/badge/Cost-Free%20Tier-brightgreen)

---

## 🎯 PROJECT OVERVIEW

CloudVault is a full-stack cloud file storage application that demonstrates:
- **Modern Frontend:** React with Tailwind CSS and Framer Motion
- **Scalable Backend:** Express.js with AWS SDK integration
- **Cloud Storage:** Amazon S3 for file storage
- **Database:** AWS DynamoDB for metadata
- **CDN:** CloudFront for fast global delivery
- **Monitoring:** CloudWatch for logging and metrics

---

## ✨ FEATURES

### User-Facing Features
- 📤 Drag-and-drop file upload
- 📥 File download with presigned URLs
- 🗑️ File deletion
- 🔗 File sharing with expiring links
- 📋 Table and grid view options
- 🔍 Search and filtering
- 📊 File statistics dashboard
- 🎨 Dark theme with glassmorphism UI
- ⚡ Smooth animations and transitions
- 🔔 Real-time toast notifications

### Technical Features
- ✅ Responsive design (mobile + desktop)
- ✅ Full error handling
- ✅ Input validation
- ✅ Security headers (Helmet.js)
- ✅ CORS support
- ✅ Environment-based configuration
- ✅ Structured logging
- ✅ AWS best practices (IAM roles, no hardcoded credentials)

---

## 🏗️ ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                      User Browser                            │
├─────────────────────────────────────────────────────────────┤
│              CloudFront CDN (Distribution)                  │
├─────────────────────────────────────────────────────────────┤
│   Frontend (React 18)          Backend (Express)            │
│   - Dashboard                  - File Upload API             │
│   - File Manager               - File Download API           │
│   - Preview Modal              - File Delete API             │
│   - Notifications              - File List API               │
│                                - Share Link API              │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│   │   S3 Bucket  │    │ DynamoDB     │    │ CloudWatch   │ │
│   │  (Files)     │    │ (Metadata)   │    │ (Logging)    │ │
│   └──────────────┘    └──────────────┘    └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 QUICK START

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd cloud-file-storage
```

### 2. Install Dependencies
```bash
# Frontend
cd frontend
npm install

# Backend (in new terminal)
cd backend
npm install
```

### 3. Start Development Servers
```bash
# Terminal 1: Frontend
cd frontend
npm run dev
# http://localhost:5173

# Terminal 2: Backend  
cd backend
npm run dev
# http://localhost:5000/api
```

### 4. Verify It Works
```bash
# Frontend: Open http://localhost:5173
# Backend: curl http://localhost:5000/health
```

---

## 📁 PROJECT STRUCTURE

```
cloud-file-storage/
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service layer
│   │   ├── styles/              # Global CSS (Tailwind)
│   │   ├── utils/               # Helpers and constants
│   │   ├── context/             # React Context (Toast)
│   │   ├── App.jsx              # Main app component
│   │   └── index.jsx            # Entry point
│   ├── .env                     # Local config
│   ├── .env.production          # Production config
│   └── package.json
│
├── backend/
│   ├── config/                  # AWS configuration
│   ├── controllers/             # Route handlers
│   ├── services/                # Business logic (S3, DynamoDB)
│   ├── routes/                  # API routes
│   ├── middleware/              # Validation, error handling
│   ├── utils/                   # Helper functions
│   ├── server.js                # Express server
│   ├── .env                     # Config
│   └── package.json
│
├── SETUP_GUIDE.md               # Complete setup guide
├── AWS_DEPLOYMENT_CHECKLIST.md  # AWS deployment steps
├── PROJECT_STATUS.md            # Detailed project status
├── QUICKSTART.md                # Quick start guide
└── README.md                    # This file
```

---

## 🔧 CONFIGURATION

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=CloudVault
```

### Backend (.env)
```env
PORT=5000
NODE_ENV=development

# AWS
AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-files
AWS_DYNAMODB_TABLE=Files

# File constraints
MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,jpeg,docx

# CORS
FRONTEND_URL=http://localhost:5173
```

---

## 📦 DEPENDENCIES

### Frontend
- **React 18:** UI library
- **Tailwind CSS:** Styling
- **Framer Motion:** Animations
- **Axios:** HTTP client
- **React Icons:** Icon library
- **Date-fns:** Date formatting

### Backend
- **Express:** Web framework
- **Axios:** HTTP library
- **AWS SDK v3:** AWS integration
- **Multer:** File upload handling
- **Helmet:** Security headers
- **CORS:** Cross-origin support

---

## 🧪 TESTING ENDPOINTS

### Health Check
```bash
curl http://localhost:5000/health
```

### List Files
```bash
curl http://localhost:5000/api/files/list
```

### Upload File
```bash
curl -X POST \
  -F "file=@test.pdf" \
  http://localhost:5000/api/files/upload
```

### API Documentation
```bash
curl http://localhost:5000
```

---

## ☁️ AWS DEPLOYMENT

### Quick Setup (30 minutes)

1. **S3 Buckets**
   ```bash
   # File storage
   aws s3 mb s3://akshit-file-storage-files --region ap-south-1
   
   # Frontend hosting
   aws s3 mb s3://akshit-file-storage-app --region ap-south-1
   ```

2. **DynamoDB Table**
   ```bash
   aws dynamodb create-table \
     --table-name Files \
     --attribute-definitions AttributeName=fileId,AttributeType=S AttributeName=uploadedAt,AttributeType=N \
     --key-schema AttributeName=fileId,KeyType=HASH AttributeName=uploadedAt,KeyType=RANGE \
     --billing-mode PAY_PER_REQUEST \
     --region ap-south-1
   ```

3. **EC2 Instance**
   - Launch Ubuntu 22.04 t2.micro
   - Install Node.js
   - Deploy backend

4. **CloudFront CDN**
   - Create distribution
   - Origin: S3 bucket
   - Default root object: index.html

### Full Deployment Guide
See **AWS_DEPLOYMENT_CHECKLIST.md**

---

## 🔐 SECURITY

### Frontend
- Environment variables for sensitive data
- No hardcoded API endpoints
- HTTPS ready

### Backend
- Helmet security headers
- CORS validation
- Request validation & sanitization
- File type & size validation
- AWS IAM roles (no hardcoded credentials)
- Error handling without exposing internals

---

## 📊 PERFORMANCE

| Metric | Value |
|--------|-------|
| Frontend Build | ~2-3 seconds |
| Backend Start | ~1 second |
| File Upload (50MB) | ~5-10 seconds (network dependent) |
| S3 Latency | ~50-200ms |
| DynamoDB Latency | ~10-50ms |
| CloudFront Edge | ~100-500ms (geo-dependent) |

---

## 💰 COST ESTIMATE

**Monthly Cost: $0 (Free Tier)**

| Service | Free Tier Limit | Your Usage | Cost |
|---------|-----------------|-----------|------|
| EC2 | 750 hours | ~730 hours | $0 |
| S3 | 5GB | ~1GB | $0 |
| DynamoDB | On-demand | Pay-per-request | $0 |
| CloudFront | 1GB egress | ~100MB | $0 |
| CloudWatch | 5GB logs | ~500MB | $0 |
| **Total** | | | **$0** |

*Charges only if you exceed Free Tier limits*

---

## 🐛 TROUBLESHOOTING

### Frontend Issues

**CSS not loading**
```bash
# Make sure Tailwind CSS is compiled
npm run dev -- --force
```

**API connection failed**
```bash
# Check backend is running
curl http://localhost:5000/health

# Update .env API URL if needed
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend Issues

**Port already in use**
```bash
# Kill process on port 5000
lsof -i :5000
kill -9 <PID>
```

**AWS credentials error**
```bash
# Add credentials to .env for local development
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret

# Or configure AWS CLI
aws configure --profile cloudvault-dev
```

---

## 📚 DOCUMENTATION

- **[QUICKSTART.md](./QUICKSTART.md)** - 2-minute setup guide
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete setup & deployment guide
- **[AWS_DEPLOYMENT_CHECKLIST.md](./AWS_DEPLOYMENT_CHECKLIST.md)** - Step-by-step AWS deployment
- **[PROJECT_STATUS.md](./PROJECT_STATUS.md)** - Detailed project status and metrics
- **[REFERENCE_GUIDE.md](./REFERENCE_GUIDE.md)** - API reference

---

## 🎓 WHAT YOU'LL LEARN

By exploring this project, you'll understand:
- Modern React development (hooks, context, components)
- Full-stack architecture (frontend + backend + database)
- AWS cloud services (S3, DynamoDB, EC2, CloudFront)
- Node.js/Express server development
- File upload handling
- REST API design
- Security best practices
- Tailwind CSS styling
- Animation libraries (Framer Motion)
- Environment configuration management

---

## 🤝 CONTRIBUTION

Feel free to fork, modify, and deploy this project for your own use!

### Potential Improvements
- [ ] Add user authentication
- [ ] Implement file sharing with permissions
- [ ] Add file versioning
- [ ] Add encryption at rest
- [ ] Add advanced analytics
- [ ] Add file collaboration features
- [ ] Add mobile app
- [ ] Add API rate limiting

---

## 📄 LICENSE

MIT License - See LICENSE file for details

---

## ✅ PROJECT CHECKLIST

- [x] Frontend components built
- [x] Backend API implemented
- [x] AWS integration configured
- [x] All errors fixed
- [x] CSS loading properly
- [x] Icon imports corrected
- [x] Error handling implemented
- [x] Documentation complete
- [x] Local development ready
- [x] AWS deployment guide provided

---

## 🚀 DEPLOYMENT STATUS

| Environment | Status | URL |
|-------------|--------|-----|
| **Local Dev** | ✅ Ready | http://localhost:5173 |
| **Backend** | ✅ Ready | http://localhost:5000/api |
| **Production** | 📋 Ready to deploy | See AWS_DEPLOYMENT_CHECKLIST.md |

---

## 🎉 GET STARTED NOW!

```bash
# 1. Install dependencies
npm install

# 2. Start frontend
cd frontend && npm run dev

# 3. Start backend (new terminal)
cd backend && npm run dev

# 4. Open browser
# http://localhost:5173
```

**Happy coding!** 🚀

---

**Made with ❤️ for cloud developers**  
*CloudVault - Secure, Fast, Scalable File Storage*
