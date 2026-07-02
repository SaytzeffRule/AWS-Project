# ☁️ Cloud File Storage and Sharing System

A **production-quality, full-stack web application** for uploading, managing, and sharing files using AWS cloud services.

---

## 🎯 Features

### Core Features
- ✅ **Upload Files to S3** - Drag & drop interface with progress tracking
- ✅ **Browse Files** - Beautiful grid layout with file icons and metadata
- ✅ **Download Files** - Secure pre-signed URLs for direct downloads
- ✅ **Delete Files** - Remove files from S3 and metadata from DynamoDB
- ✅ **Share Files** - Generate shareable links for collaboration

### Advanced Features
- ✨ **Drag & Drop Upload** - Intuitive file upload experience
- 📊 **Upload Progress Bar** - Real-time progress tracking
- 🖼️ **File Preview** - View images and PDFs in modal
- 🏷️ **File Type Icons** - Visual indicators for file types
- 🔍 **Search Functionality** - Find files by name
- 🔄 **Sorting** - Sort by name, date, or size
- 📋 **Copy Shareable Link** - One-click link sharing
- 🔔 **Toast Notifications** - Real-time feedback (success/error)
- ⚡ **Loading Skeletons** - Beautiful loading states

---

## 🏗️ Architecture

```
Frontend (React + Vite)           Backend (Node.js + Express)      AWS Services
    ↓                                      ↓                              ↓
- Upload Component     ────→   - File Controller      ────→   - S3 Bucket (Storage)
- File List            ────→   - AWS S3 Service      ────→   - DynamoDB (Metadata)
- Search & Sort        ────→   - DynamoDB Service    ────→   - EC2 (Backend Host)
- Download/Delete      ────→   - Express Routes      ────→   
- File Preview         ────→   - Validation
```

---

## 📋 Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **React Icons** - Icon library

### Backend
- **Node.js 18+** - Runtime
- **Express.js** - Web framework
- **AWS SDK v3** - AWS integration
- **dotenv** - Environment variables
- **Multer** - File upload handling

### AWS Services
- **S3** - File storage
- **DynamoDB** - Metadata database
- **EC2** - Backend hosting
- **IAM** - Access control

---

## 📁 Project Structure

```
cloud-file-storage/
├── frontend/                    # React Application
│   ├── public/
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API integration
│   │   ├── utils/               # Helper functions
│   │   ├── App.jsx
│   │   └── index.jsx
│   ├── .env.local               # Frontend env variables
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                     # Node.js/Express Application
│   ├── config/                  # AWS & app configuration
│   ├── routes/                  # API routes
│   ├── controllers/             # Route handlers
│   ├── services/                # Business logic
│   ├── middleware/              # Custom middleware
│   ├── utils/                   # Helper functions
│   ├── server.js                # Express app setup
│   ├── .env                     # Backend env variables
│   ├── package.json
│   └── .gitignore
│
├── docs/                        # Documentation
│   ├── AWS_SETUP.md             # AWS resource setup guide
│   ├── API_DOCUMENTATION.md     # API endpoints reference
│   └── DEPLOYMENT.md            # Deployment instructions
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- AWS Account
- AWS CLI configured

### 1️⃣ Setup AWS Resources
```bash
# See docs/AWS_SETUP.md for detailed steps
# Create S3 bucket, DynamoDB table, EC2 instance
```

### 2️⃣ Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your AWS details and credentials

# Start development server
npm run dev

# Server runs on http://localhost:5000
```

### 3️⃣ Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
cat > .env.local << 'EOF'
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Cloud File Storage
EOF

# Start development server
npm run dev

# App runs on http://localhost:5173
```

### 4️⃣ Test the Application
- Open http://localhost:5173 in browser
- Try uploading a file (pdf, jpg, png, docx)
- Verify file appears in the list
- Test download, preview, and delete functionality

---

## 📚 API Documentation

See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for detailed API endpoints.

### Quick Reference

```
POST   /api/files/upload        - Upload file
GET    /api/files/list          - Get all files
GET    /api/files/:id/download  - Get download URL
DELETE /api/files/:id           - Delete file
POST   /api/files/:id/share     - Generate share link
```

---

## 🔐 Security

- ✅ Environment variables for AWS credentials (never hardcoded)
- ✅ File size validation (max 50MB)
- ✅ File type whitelist (pdf, jpg, png, docx)
- ✅ Pre-signed URLs for secure downloads
- ✅ CORS properly configured
- ✅ Error handling without exposing internals
- ✅ IAM roles with least privilege access

---

## 🧪 Testing

### Manual Testing Checklist
- [ ] Upload different file types
- [ ] Verify files appear in list
- [ ] Download file
- [ ] Delete file
- [ ] Search functionality
- [ ] Sort by name/date/size
- [ ] Copy share link
- [ ] Error handling (large file, invalid type)

---

## 📦 Deployment

### Frontend Deployment
```bash
cd frontend
npm run build

# Upload build/ to S3 bucket for static hosting
```

### Backend Deployment
```bash
# SSH into EC2 instance
ssh -i key.pem ubuntu@EC2_PUBLIC_IP

# Clone repo and setup
git clone <repo-url>
cd backend
npm install

# Start with PM2
pm2 start server.js --name "file-storage-api"
pm2 startup
pm2 save
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed steps.

---

## 🐛 Troubleshooting

### S3 Upload Fails
- Check AWS credentials in .env
- Verify IAM permissions
- Check S3 bucket exists and CORS is configured

### Files Don't Appear
- Check DynamoDB table exists
- Verify IAM role has DynamoDB permissions
- Check backend logs for errors

### CORS Errors
- Verify CORS is enabled in S3 bucket
- Check FRONTEND_URL in backend .env
- Verify API base URL in frontend .env.local

---

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development

AWS_REGION=ap-south-1
AWS_S3_BUCKET=akshit-file-storage-app
AWS_DYNAMODB_TABLE=Files

MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=pdf,jpg,png,docx

FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Cloud File Storage
```

---

## 🤝 Contributing

This is a learning project. Feel free to extend with:
- User authentication
- File sharing with permissions
- File versioning
- Advanced search with filters
- Batch operations

---

## 📄 License

MIT License - Free to use for educational purposes.

---

## 📞 Support

For issues or questions:
1. Check the docs folder
2. Review AWS_SETUP.md for resource creation
3. Check backend/API logs for errors
4. Verify .env variables are set correctly

---

**Built with ❤️ using AWS, React, and Node.js**
