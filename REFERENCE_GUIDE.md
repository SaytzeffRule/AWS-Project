# 📖 COMPLETE REFERENCE GUIDE

Master guide for all aspects of the Cloud File Storage application.

---

## 📚 DOCUMENTATION INDEX

### Getting Started
1. [QUICKSTART.md](QUICKSTART.md) - 5-minute setup guide
2. [README.md](README.md) - Project overview

### Setup & Deployment
1. [docs/AWS_SETUP.md](docs/AWS_SETUP.md) - Create AWS resources
2. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) - Production deployment

### Development Reference
1. [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) - All API endpoints
2. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Complete technical summary

### Interview & Presentation
1. [docs/VIVA_GUIDE.md](docs/VIVA_GUIDE.md) - 29 common questions with answers

---

## 🚀 QUICK NAVIGATION

### I want to...

#### Get started immediately
→ Read [QUICKSTART.md](QUICKSTART.md)

#### Understand the architecture
→ Read [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) section "Architecture Overview"

#### Setup AWS resources
→ Follow [docs/AWS_SETUP.md](docs/AWS_SETUP.md) step-by-step

#### Deploy to production
→ Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

#### Test the API
→ Check [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)

#### Prepare for interview/viva
→ Study [docs/VIVA_GUIDE.md](docs/VIVA_GUIDE.md)

#### Understand the code
→ Explore `/backend` and `/frontend` directories

#### Fix an issue
→ Check "Troubleshooting" in [QUICKSTART.md](QUICKSTART.md)

---

## 💻 DEVELOPMENT QUICK REFERENCE

### Directory Structure

```
Backend Organization:
- config/        → AWS setup, constants
- routes/        → API endpoint definitions
- controllers/   → Request handlers
- services/      → Business logic (S3, DynamoDB, files)
- middleware/    → Express middleware
- utils/         → Helper functions

Frontend Organization:
- components/    → Reusable React components
- pages/         → Page-level components
- services/      → API integration, business logic
- utils/         → Helpers, constants, validators
- styles/        → Global CSS with Tailwind
```

### Key Files

| File | Purpose |
|------|---------|
| `backend/server.js` | Express app setup, routes |
| `backend/config/awsConfig.js` | AWS SDK initialization |
| `backend/services/fileService.js` | File operation logic |
| `frontend/src/App.jsx` | Main React component |
| `frontend/src/pages/Dashboard.jsx` | Main page with all features |
| `frontend/src/services/api.js` | HTTP client setup |

---

## 🔧 COMMON TASKS

### Add a New API Endpoint

1. **Create controller method** in `backend/controllers/fileController.js`
```javascript
export const myNewEndpoint = async (req, res, next) => {
  try {
    // Your logic here
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
```

2. **Add route** in `backend/routes/fileRoutes.js`
```javascript
router.post('/my-endpoint', myNewEndpoint);
```

3. **Test with curl**
```bash
curl -X POST http://localhost:5000/api/files/my-endpoint
```

### Add a New Frontend Component

1. **Create component** in `frontend/src/components/MyComponent.jsx`
```javascript
export const MyComponent = ({ prop1, prop2 }) => {
  return <div>My Component</div>;
};
```

2. **Import and use** in a page
```javascript
import MyComponent from '../components/MyComponent.jsx';

// In JSX:
<MyComponent prop1="value" prop2={variable} />
```

### Modify DynamoDB Schema

1. **Update item structure** in `backend/services/dynamoService.js`
2. **Create migration** (manually for now - no ORM)
3. **Update GSI** if needed via AWS CLI
4. **Test queries** with new schema

### Add Error Handling

Error handling is already implemented:
- Backend: Global error middleware in `server.js`
- Frontend: Try-catch in components, Toast notifications
- Just add new error cases to existing handlers

---

## 🔒 SECURITY CHECKLIST

Before deploying to production:

- [ ] Remove all `.env` files from git history
- [ ] Enable HTTPS (SSL certificates)
- [ ] Configure CORS properly (not `*` in production)
- [ ] Add rate limiting to backend
- [ ] Enable S3 versioning and backup
- [ ] Setup DynamoDB backups
- [ ] Configure CloudWatch monitoring
- [ ] Enable AWS CloudTrail for audit logs
- [ ] Rotate AWS credentials regularly
- [ ] Enable MFA for AWS console access

---

## 📊 MONITORING & DEBUGGING

### View Backend Logs

```bash
# Development
npm run dev
# Logs appear in console

# Production (on EC2)
pm2 logs file-storage-api
pm2 monit
```

### View Frontend Errors

```bash
# Browser DevTools (F12)
Console tab → Check for JavaScript errors
Network tab → Check API responses
```

### Monitor AWS Services

```bash
# S3 usage
aws s3 ls --summarize --human-readable --recursive s3://akshit-file-storage-app/

# DynamoDB metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ConsumedWriteCapacityUnits \
  --dimensions Name=TableName,Value=Files \
  --start-time 2025-04-01T00:00:00Z \
  --end-time 2025-04-22T23:59:59Z \
  --period 3600 \
  --statistics Sum

# EC2 instances
aws ec2 describe-instances --region ap-south-1
```

---

## 🐛 DEBUGGING GUIDE

### Backend Not Starting

```bash
# Check Node version
node --version

# Check if port is already in use
# Windows:
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# Mac/Linux:
lsof -ti:5000 | xargs kill -9

# Check .env file
cat backend/.env

# Start with verbose logging
NODE_DEBUG=* npm run dev
```

### API Request Failing

```bash
# Test with curl
curl -X GET http://localhost:5000/api/files/list

# Check backend console for error
# Check browser Network tab
# Verify AWS credentials

# Check CORS
# Should show Access-Control-Allow-Origin header
```

### Frontend Not Loading

```bash
# Check Vite server
npm run dev

# Clear node_modules
rm -rf node_modules package-lock.json
npm install

# Check .env.local
cat frontend/.env.local

# Check for port conflicts
lsof -ti:5173
```

### S3 Upload Failing

```bash
# Test S3 access
aws s3 ls s3://akshit-file-storage-app/

# Check IAM permissions
aws iam get-user

# Verify bucket exists
aws s3api head-bucket --bucket akshit-file-storage-app

# Check bucket policy
aws s3api get-bucket-policy --bucket akshit-file-storage-app
```

---

## 📈 PERFORMANCE TIPS

### Improve Frontend Speed
- Enable image lazy loading
- Use React.memo for expensive components
- Code splitting with dynamic imports
- Reduce Tailwind CSS bundle with purge

### Improve Backend Speed
- Add Redis caching for frequent queries
- Implement request batching
- Use connection pooling
- Optimize DynamoDB queries with GSI

### Improve Database Speed
- Monitor DynamoDB throttling
- Use on-demand billing for variable load
- Add caching layer (Redis)
- Implement query batching

### Improve Network Speed
- Enable CloudFront compression
- Use CloudFront caching
- Implement Service Workers for offline support
- Use pre-signed URLs for downloads

---

## 🔄 WORKFLOW EXAMPLES

### Typical Development Day

```bash
# 1. Start backend (Terminal 1)
cd backend
npm run dev

# 2. Start frontend (Terminal 2)
cd frontend
npm run dev

# 3. Open browser
http://localhost:5173

# 4. Make changes, auto-reload happens
# Frontend auto-reloads with Vite
# Backend auto-reloads with nodemon

# 5. Test changes in browser
# Check Console tab (F12) for errors
# Use Network tab to inspect API calls

# 6. Check backend logs in terminal for errors
```

### Deploying Changes

```bash
# 1. Commit code to git
git add .
git commit -m "feature: add new feature"

# 2. Push to repository
git push origin main

# 3. For backend on EC2:
ssh -i key.pem ubuntu@EC2_IP
cd cloud-file-storage
git pull
npm install
pm2 restart file-storage-api

# 4. For frontend:
cd frontend
npm run build
aws s3 sync dist/ s3://cloud-file-storage-frontend/ --delete
```

---

## 🎯 FEATURE CHECKLIST

### Implemented ✅
- [x] File upload (drag & drop)
- [x] File listing with metadata
- [x] File download (pre-signed URLs)
- [x] File deletion
- [x] File sharing with tokens
- [x] Search functionality
- [x] Sort by name/date/size
- [x] File preview (images, PDFs)
- [x] Upload progress tracking
- [x] Toast notifications
- [x] Beautiful responsive UI
- [x] Error handling
- [x] Validation (client & server)
- [x] AWS integration
- [x] Documentation

### Could Add 🔧
- [ ] User authentication
- [ ] File versioning
- [ ] Advanced permissions
- [ ] Email notifications
- [ ] File compression
- [ ] Batch operations
- [ ] Real-time sync (WebSockets)
- [ ] Advanced search (Elasticsearch)
- [ ] Image thumbnails (Lambda)
- [ ] Activity audit log

---

## 🆘 GETTING HELP

### Online Resources
- [AWS Documentation](https://docs.aws.amazon.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Stack Overflow](https://stackoverflow.com/)

### Debugging Steps
1. **Read the error message carefully**
2. **Check the relevant logs** (browser console, server logs)
3. **Google the error** (usually someone had it before)
4. **Isolate the issue** (which layer? backend/frontend/AWS?)
5. **Test with curl** (for API issues)
6. **Read documentation** (AWS, Express, React docs)

### Common Error Solutions

| Error | Solution |
|-------|----------|
| ENOENT: no such file | Check file paths, .env file |
| CORS error | Check backend CORS config |
| 403 Forbidden (AWS) | Check IAM permissions |
| File too large | Check MAX_FILE_SIZE in .env |
| Port already in use | Kill process on that port |
| Cannot find module | Run `npm install` |
| Backend not responding | Check if server is running |
| S3 upload fails | Check AWS credentials |
| DynamoDB error | Check table exists, permissions |

---

## 📝 CODE STYLE GUIDE

### JavaScript/Node.js
```javascript
// Use async/await, not callbacks
async function myFunction() {
  try {
    const result = await someAsyncOperation();
    return result;
  } catch (error) {
    logger.error('Error:', error);
    throw error;
  }
}

// Use const/let, not var
const CONSTANT = 'value';
let variable = 'initial';

// Use template literals
const message = `File ${name} uploaded at ${time}`;

// Use arrow functions in callbacks
files.map((file) => file.name);
```

### React/JSX
```javascript
// Use functional components with hooks
export const MyComponent = ({ prop1, prop2 }) => {
  const [state, setState] = useState(null);

  useEffect(() => {
    // Side effects
  }, []);

  return (
    <div>
      {/* JSX */}
    </div>
  );
};

// Use meaningful component names
// ✅ FileUploadModal
// ❌ Modal1

// Destructure props
// ✅ ({ name, size }) => ...
// ❌ (props) => props.name ...
```

### CSS/Tailwind
```jsx
// Use Tailwind classes
<div className="flex items-center gap-4 p-6 rounded-lg bg-blue-500">
  {/* Content */}
</div>

// Create custom components for repeated patterns
const Button = ({ children, ...props }) => (
  <button className="px-4 py-2 rounded-lg btn-neon" {...props}>
    {children}
  </button>
);
```

---

## ✨ BEST PRACTICES SUMMARY

1. **Keep It Simple**
   - Don't over-engineer
   - Use the simplest solution that works
   - Refactor when patterns emerge

2. **Security First**
   - Always validate input (client AND server)
   - Never trust client-side security
   - Use environment variables for secrets

3. **Error Handling**
   - Always catch and handle errors
   - Provide useful error messages to users
   - Log errors for debugging

4. **Testing**
   - Test manually as you develop
   - Use curl for API testing
   - Use browser DevTools for frontend

5. **Documentation**
   - Comment complex code
   - Document API endpoints
   - Keep README updated

6. **Version Control**
   - Commit frequently with clear messages
   - Never commit secrets (.env)
   - Use branches for features

7. **Performance**
   - Measure before optimizing
   - Focus on bottlenecks first
   - Use caching strategically

---

## 🎓 LEARNING RESOURCES

### By Topic

#### AWS
- [AWS S3 Guide](https://docs.aws.amazon.com/s3/)
- [DynamoDB Guide](https://docs.aws.amazon.com/dynamodb/)
- [EC2 Guide](https://docs.aws.amazon.com/ec2/)
- [IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/)

#### Backend
- [Express.js Guide](https://expressjs.com/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)
- [AWS SDK for JS](https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/)

#### Frontend
- [React Docs](https://react.dev/)
- [Vite Guide](https://vitejs.dev/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Framer Motion](https://www.framer.com/motion/)

#### Full Stack
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [12 Factor App](https://12factor.net/)

---

## 📞 SUPPORT & CONTACT

For questions about:
- **AWS Setup**: Check [docs/AWS_SETUP.md](docs/AWS_SETUP.md)
- **Deployment**: Check [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- **API Usage**: Check [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- **Interview Prep**: Check [docs/VIVA_GUIDE.md](docs/VIVA_GUIDE.md)
- **Getting Started**: Check [QUICKSTART.md](QUICKSTART.md)
- **Architecture**: Check [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

---

## 🏆 YOU'VE GOT THIS!

This comprehensive guide covers everything you need to succeed with this project. 

Remember:
- Start with [QUICKSTART.md](QUICKSTART.md)
- Read the documentation relevant to your task
- Debug systematically
- Ask for help when stuck
- Keep learning!

**Happy coding! 🚀**

---

*Last Updated: April 21, 2025*
*Version: 1.0 - Production Ready*
