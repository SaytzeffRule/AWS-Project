# 📚 VIVA SUPPORT GUIDE

Complete guide with common viva questions, answers, and key concepts for the Cloud File Storage project.

---

## 🏛️ ARCHITECTURE & DESIGN QUESTIONS

### Q1: Explain the overall system architecture

**Answer:**
The application follows a three-tier architecture:

1. **Frontend (React + Vite)**
   - User interface for uploading, browsing, downloading files
   - Client-side validation and error handling
   - Real-time UI updates with Framer Motion animations
   - Communicates via REST API calls

2. **Backend (Node.js + Express)**
   - REST API server for file operations
   - AWS SDK integration for S3 and DynamoDB
   - Business logic and validation layer
   - Request/response handling with error handling

3. **AWS Services**
   - **S3**: File storage (scalable, durable, 99.99%)
   - **DynamoDB**: Metadata database (fast key-value lookups)
   - **EC2**: Backend server hosting
   - **IAM**: Access control and security

### Q2: Why did you choose these specific AWS services?

**Answer:**
- **S3**: Best for unstructured file storage - massively scalable, built-in redundancy, cost-effective
- **DynamoDB**: NoSQL for metadata - fast queries, automatic scaling, perfect for key-value lookups
- **EC2**: Full control over backend environment, flexible scaling, integrates well with other AWS services
- **IAM**: Security - least privilege access, no hardcoded credentials

### Q3: Explain the data flow for file upload

**Answer:**
```
1. User selects file in browser
2. Frontend validates (size, type)
3. File sent to backend via multipart/form-data
4. Backend validates again
5. Generate unique ID (UUID)
6. Upload file to S3
7. Get S3 URL
8. Store metadata in DynamoDB
9. Return response with file details
10. Frontend updates UI with new file
```

### Q4: What are the advantages of pre-signed URLs?

**Answer:**
- **Security**: Time-limited access to S3 objects
- **Scalability**: Direct browser-to-S3 downloads without server overhead
- **Performance**: Faster downloads as data bypasses backend
- **Flexibility**: Can specify permissions (read, write, expiration)
- **Privacy**: Users can't directly access S3 without pre-signed URL

---

## 🗄️ DATABASE DESIGN QUESTIONS

### Q5: Explain the DynamoDB schema design

**Answer:**
```
Primary Key:
- Partition Key: fileId (HASH) - Unique identifier
- Sort Key: uploadedAt (RANGE) - Unix timestamp

This design allows:
- Unique identification of each file
- Efficient sorting by upload date
- Range queries for time-based filtering
- GSI on userId for fetching user's files
```

### Q6: Why use DynamoDB instead of SQL database?

**Answer:**
- **Scalability**: Automatic scaling without capacity planning
- **Flexibility**: Schema-less, easy to add new attributes
- **Performance**: Millisecond latency at scale
- **Operational**: Fully managed, no server maintenance
- **Use case**: File metadata = key-value lookups (perfect for NoSQL)

### Q7: How would you handle file searching?

**Answer:**
```javascript
// Currently: Client-side filtering + scan
// For production:
// Add GSI with search terms or implement:

// Option 1: Full-text search
aws opensearch (similar to Elasticsearch)

// Option 2: DynamoDB Global Secondary Index
GSI on "originalName" for partial matching

// Option 3: DynamoDB Query with FilterExpression
FilterExpression: "contains(fileName, :search)"
```

---

## 🔐 SECURITY QUESTIONS

### Q8: How do you handle AWS credentials securely?

**Answer:**
- **Development**: Store in `.env` (`.gitignore` prevents commits)
- **Production**: Use EC2 IAM Role (no credentials needed)
- **Never**: Hardcode credentials in source code
- **Best Practice**: Use temporary credentials, rotate regularly

### Q9: Explain file upload validation

**Answer:**
```
1. Client-side validation:
   - File size check (50MB limit)
   - File type check (pdf, jpg, png, docx only)
   - User feedback before upload

2. Server-side validation:
   - ALWAYS validate again (client can be bypassed)
   - Check file size and type
   - Sanitize file names
   - Rate limiting to prevent abuse

3. AWS validation:
   - IAM permissions restrict access
   - S3 bucket policies protect storage
```

### Q10: How do you prevent unauthorized file access?

**Answer:**
- **S3 Block Public Access**: Enabled (files not publicly accessible)
- **Pre-signed URLs**: Time-limited access only
- **IAM Roles**: Least privilege principle
- **Encryption**: Files encrypted at rest in S3
- **CORS**: Only allow requests from frontend domain
- **No direct S3 URLs**: All access through backend API

---

## 🚀 PERFORMANCE & SCALABILITY QUESTIONS

### Q11: How would you handle 1 million file uploads?

**Answer:**
```
Bottlenecks & Solutions:
1. DynamoDB capacity
   - Switch to on-demand billing
   - Implement caching (Redis)
   - Add GSI for common queries

2. S3 limitations (actually not a concern - unlimited)
   - Use S3 Transfer Acceleration
   - Implement multipart uploads for large files

3. EC2 backend
   - Horizontal scaling with load balancer (ALB)
   - Auto-scaling groups
   - Nginx reverse proxy

4. Frontend
   - CloudFront CDN (already handles scale)
   - Progressive loading, pagination

5. Database
   - Partition key = fileId ✓ (good distribution)
   - Consider DynamoDB Streams for analytics
```

### Q12: Explain caching strategy

**Answer:**
```
1. Frontend (Browser)
   - CloudFront caches static assets
   - Cache-Control headers: 1 day for images, 1 hour for JS

2. Backend
   - In-memory cache for frequently accessed metadata
   - Redis for session/temporary data

3. S3
   - CloudFront caches public URLs
   - S3 Transfer Acceleration for downloads

4. DynamoDB
   - Query results cached in backend RAM
   - TTL for auto-cleanup of old records
```

---

## 🔧 TECHNICAL IMPLEMENTATION QUESTIONS

### Q13: Explain the middleware pattern used in Express

**Answer:**
```javascript
// Request → Auth Middleware → Validation → Controller → Service → DB Response
// Error handling middleware catches all errors

app.use(errorHandler); // Global error handling
app.use(cors()); // CORS for cross-origin requests
app.use(helmet()); // Security headers

// Route-specific middleware
router.post('/upload', validateFileUpload, uploadFile);
// validateFileUpload checks file before controller
```

### Q14: How do you handle errors in the application?

**Answer:**
```
Frontend:
- Try-catch in async functions
- Toast notifications for user feedback
- Validation before API calls

Backend:
- Global error handler middleware
- Validation at route level
- Specific error messages
- Logging for debugging
- HTTP status codes (404, 413, 500, etc.)
```

### Q15: Explain React state management approach

**Answer:**
```
Used: React Hooks + Context (not Redux for simplicity)

- useState: Component-level state
- useEffect: Side effects (API calls, timers)
- useRef: Direct DOM access, file input

Could upgrade to:
- Redux for complex state
- Zustand for lightweight state management
- React Query for server state
```

---

## 📈 ADVANCED QUESTIONS

### Q16: How would you implement real-time file sync?

**Answer:**
```
Options:
1. WebSockets (Socket.io)
   - Real-time notifications when file uploaded/deleted
   - Live file list updates

2. Server-Sent Events (SSE)
   - One-way: server → client
   - Simpler than WebSocket

3. Polling
   - Simple but inefficient
   - Frontend checks every N seconds

Implementation:
- Connect WebSocket on Dashboard mount
- Listen for 'file:uploaded', 'file:deleted'
- Update state with new data
- Emit events from backend when file operations occur
```

### Q17: How would you add version control for files?

**Answer:**
```
Schema update:
{
  fileId: "uuid",
  versionNumber: 1,  // NEW
  previousVersionId: "uuid",  // NEW
  uploadedAt: timestamp,
  originalName: "doc.pdf",
  fileName: "doc_uuid.pdf",
  ...
}

Implementation:
1. On re-upload same file:
   - Don't overwrite S3 object
   - Create new file with versionNumber++
   - Link to previous version
   - Keep in DynamoDB

2. Fetching:
   - Get latest version by default
   - Allow viewing version history
   - Restore to previous version

3. Cleanup:
   - TTL on old versions (keep 30 days)
   - Manual deletion option
```

### Q18: How would you implement file sharing with expiration?

**Answer:**
```
Current:
- Generate shareToken
- Store in DynamoDB with shareExpiresAt
- Anyone with token can access

Enhanced:
- Generate unique share link with token
- Add permissions (view, download, edit)
- Track who accessed shared file
- Auto-expire after N days
- Send share link via email
- Revoke access anytime
- Analytics: who accessed, when, how many times
```

### Q19: Explain the complete CI/CD pipeline

**Answer:**
```
Git Push → GitHub Actions:
  1. Lint & test code
  2. Build backend (npm run build)
  3. Build frontend (npm run build)
  4. SSH into EC2
  5. Stop old process (pm2 stop)
  6. Deploy new version
  7. Start new process (pm2 start)
  8. Upload frontend to S3
  9. Invalidate CloudFront cache
  10. Run smoke tests
  11. Alert on failure
```

### Q20: How would you implement user authentication?

**Answer:**
```
Simple implementation:
1. Add users table in DynamoDB
   - userId, email, hashedPassword, createdAt

2. Backend endpoints:
   - POST /auth/signup → hash password, create user
   - POST /auth/login → verify password, return JWT
   - GET /auth/me → verify JWT, return user

3. Frontend:
   - Login page, store JWT in localStorage
   - Add JWT to all API headers
   - Logout clears JWT

4. Security:
   - Use bcrypt for password hashing
   - JWT with expiration (1 hour)
   - Refresh token for extending session
   - HTTPS only
```

---

## 📊 CONCEPTUAL QUESTIONS

### Q21: What is REST API? How does your project use it?

**Answer:**
```
REST = Representational State Transfer
Principles:
1. Client-Server: Separate concerns
2. Statelessness: Each request is independent
3. Cacheable: Responses can be cached
4. Uniform Interface: Consistent URLs and methods

Project Implementation:
- POST /api/files/upload → Create
- GET /api/files/list → Read
- DELETE /api/files/:id → Delete
- POST /api/files/:id/share → Create share link

Benefits:
- Predictable API structure
- Easy to test and document
- Standard HTTP methods
```

### Q22: Explain the MVC pattern used

**Answer:**
```
Model: Data (DynamoDB, S3)
View: React frontend
Controller: Express route handlers

Flow:
Route → Controller → Service → Model → Database
↓
Service processes and formats
↓
Controller returns JSON
↓
Frontend renders in UI
```

### Q23: What is middleware? Why use it?

**Answer:**
```
Middleware = Functions that process request before reaching controller

Why:
1. Authentication - Check credentials
2. Authorization - Check permissions
3. Validation - Validate input
4. Logging - Track requests
5. Error handling - Catch exceptions
6. CORS - Allow cross-origin requests

Example in project:
- validateFileUpload: Check file size/type
- errorHandler: Catch and format errors
- cors: Handle cross-origin requests
```

### Q24: Explain the difference between async/await and Promises

**Answer:**
```
Promises:
const upload = uploadFile(file)
  .then(result => console.log(result))
  .catch(error => console.error(error))

Async/Await (cleaner):
async function handleUpload() {
  try {
    const result = await uploadFile(file);
    console.log(result);
  } catch (error) {
    console.error(error);
  }
}

Advantages of Async/Await:
- More readable (looks like sync code)
- Easier error handling (try-catch)
- Better debugging
- Sequential execution without nested .then()
```

### Q25: What is the purpose of environment variables?

**Answer:**
```
Environment variables:
- Store configuration separate from code
- Different values for dev/production
- Keep secrets secure (never commit .env)
- Easy to change without code changes

In project:
- AWS credentials (development only)
- API URLs (different for dev/prod)
- File size limits
- Allowed file types
- Frontend API endpoint

Best practices:
1. .env file (git ignored)
2. .env.example (template for others)
3. No hardcoded values
4. Use in: process.env.VARIABLE_NAME
```

---

## 💡 DESIGN DECISION QUESTIONS

### Q26: Why React instead of Vue/Angular?

**Answer:**
- **Learning curve**: Easier to learn
- **Flexibility**: Not opinionated, can use any libraries
- **Community**: Largest ecosystem
- **Performance**: Virtual DOM for efficient updates
- **Job market**: Most in-demand frontend framework

### Q27: Why Express instead of Django/FastAPI?

**Answer:**
- **Lightweight**: Minimal overhead, flexible architecture
- **JavaScript ecosystem**: Reuse skills from frontend
- **Speed**: Fast enough for most use cases
- **Middleware ecosystem**: Lots of ready-made middleware
- **Simplicity**: Learn and implement quickly

### Q28: Why S3 and not just store files on EC2?

**Answer:**
```
EC2 Storage Problems:
- Limited storage space
- Not scalable
- Single point of failure
- Hard to backup

S3 Advantages:
✓ Unlimited storage
✓ 99.99% durability
✓ Automatic replication
✓ CDN integration (CloudFront)
✓ Cost-effective for large files
✓ Easy access control
```

### Q29: Why DynamoDB and not PostgreSQL?

**Answer:**
```
SQL Advantages:
- Complex joins and relationships
- ACID transactions
- Well understood by most

DynamoDB Advantages:
✓ Automatic scaling
✓ Managed service (no ops)
✓ Fast key-value queries
✓ Perfect for file metadata
✓ Cost-effective (pay per request)
✓ Global tables for multi-region

For this project:
- Simple key-value lookups (fileId → data)
- No complex joins
- Metadata is denormalized
- DynamoDB is perfect fit
```

---

## 🎯 PROJECT SUMMARY

### Key Technologies:
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express, AWS SDK v3
- **Database**: DynamoDB, S3
- **Hosting**: EC2, CloudFront
- **Tools**: PM2, Nginx, Docker (optional)

### Key Features:
1. ✅ File upload (drag & drop, validation)
2. ✅ File listing with search/sort
3. ✅ Download (pre-signed URLs)
4. ✅ Delete operations
5. ✅ File sharing with expiration
6. ✅ Beautiful UI with animations
7. ✅ Error handling & toasts
8. ✅ Responsive design

### Best Practices Used:
1. ✅ Separation of concerns (MVC)
2. ✅ Error handling middleware
3. ✅ Input validation
4. ✅ Security (CORS, HTTPS, IAM)
5. ✅ Clean code with comments
6. ✅ Environment variables
7. ✅ Modular components
8. ✅ Proper logging

### What I Learned:
- Cloud infrastructure with AWS
- Full-stack development
- Database design for NoSQL
- React best practices
- Express server architecture
- Security considerations
- Deployment and scaling

---

## ❓ FINAL QUESTIONS TO EXPECT

### Performance
- "How would you optimize for 10K concurrent users?"
- "What's your caching strategy?"

### Security
- "How do you prevent DDoS attacks?"
- "What about SQL injection?" (Not applicable, but show understanding)

### Scalability
- "How would you scale this to 100 million files?"
- "What would be your architecture for multi-region?"

### Trade-offs
- "Why this instead of [alternative]?"
- "What are the limitations of this approach?"

### Hands-on
- "Walkthrough the upload flow"
- "Show me the error handling"
- "How would you debug an issue?"

---

**Good luck with your viva! 🎓**

Remember: Explain clearly, show understanding of concepts, not just memorized answers.
