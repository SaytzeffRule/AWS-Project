# 📡 API DOCUMENTATION

Base URL: `http://localhost:5000/api`

---

## 📤 1. UPLOAD FILE

**Endpoint**: `POST /files/upload`

**Description**: Upload a file to S3 and store metadata in DynamoDB

**Request**:
```
Content-Type: multipart/form-data

Body:
- file: <binary file> (required)
  - Max size: 50MB
  - Allowed types: pdf, jpg, png, docx
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "document_550e8400.pdf",
    "originalName": "document.pdf",
    "fileSize": 2048576,
    "fileType": "application/pdf",
    "uploadedAt": "2025-04-21T10:30:00Z",
    "s3Url": "https://akshit-file-storage-app.s3.ap-south-1.amazonaws.com/files/550e8400-e29b-41d4-a716-446655440000/document_550e8400.pdf",
    "status": "active"
  }
}
```

**Error Responses**:
```json
// File too large (400)
{
  "success": false,
  "error": "File size exceeds 50MB limit"
}

// Invalid file type (400)
{
  "success": false,
  "error": "File type not allowed. Allowed types: pdf, jpg, png, docx"
}

// S3 upload failed (500)
{
  "success": false,
  "error": "Failed to upload file to S3"
}
```

**Example using curl**:
```bash
curl -X POST http://localhost:5000/api/files/upload \
  -F "file=@document.pdf"
```

**Example using JavaScript**:
```javascript
const formData = new FormData();
formData.append('file', fileInputElement.files[0]);

const response = await axios.post('/api/files/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

---

## 📋 2. GET ALL FILES

**Endpoint**: `GET /files/list`

**Description**: Retrieve list of all uploaded files with metadata

**Query Parameters**:
```
sortBy: "date" | "name" | "size" (default: "date")
order: "asc" | "desc" (default: "desc")
search: string (optional, search in fileName and originalName)
limit: number (default: 100, max: 1000)
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "files": [
      {
        "fileId": "550e8400-e29b-41d4-a716-446655440000",
        "originalName": "document.pdf",
        "fileName": "document_550e8400.pdf",
        "fileSize": 2048576,
        "fileType": "application/pdf",
        "uploadedAt": "2025-04-21T10:30:00Z",
        "s3Url": "https://akshit-file-storage-app.s3.ap-south-1.amazonaws.com/...",
        "status": "active"
      },
      {
        "fileId": "660f9500-f30c-52e5-b817-557766551111",
        "originalName": "image.jpg",
        "fileName": "image_660f9500.jpg",
        "fileSize": 1024000,
        "fileType": "image/jpeg",
        "uploadedAt": "2025-04-20T15:45:00Z",
        "s3Url": "https://akshit-file-storage-app.s3.ap-south-1.amazonaws.com/...",
        "status": "active"
      }
    ],
    "count": 2,
    "sortedBy": "date",
    "order": "desc"
  }
}
```

**Example using curl**:
```bash
# Get all files
curl http://localhost:5000/api/files/list

# Get files sorted by name (ascending)
curl "http://localhost:5000/api/files/list?sortBy=name&order=asc"

# Search for files
curl "http://localhost:5000/api/files/list?search=document"
```

---

## ⬇️ 3. GET DOWNLOAD URL

**Endpoint**: `GET /files/:fileId/download`

**Description**: Generate a pre-signed URL for downloading the file from S3

**Parameters**:
```
fileId: string (required, from upload response)
expiresIn: number (optional, seconds, default: 3600 = 1 hour)
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "document.pdf",
    "downloadUrl": "https://akshit-file-storage-app.s3.ap-south-1.amazonaws.com/...(presigned URL)...",
    "expiresAt": "2025-04-21T11:30:00Z",
    "expiresIn": 3600
  }
}
```

**Error Response (404)**:
```json
{
  "success": false,
  "error": "File not found"
}
```

**Example using curl**:
```bash
# Get download URL
curl http://localhost:5000/api/files/550e8400-e29b-41d4-a716-446655440000/download

# Custom expiration (2 hours)
curl "http://localhost:5000/api/files/550e8400-e29b-41d4-a716-446655440000/download?expiresIn=7200"
```

---

## 🗑️ 4. DELETE FILE

**Endpoint**: `DELETE /files/:fileId`

**Description**: Delete file from S3 and remove metadata from DynamoDB

**Parameters**:
```
fileId: string (required)
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "document.pdf",
    "message": "File deleted successfully"
  }
}
```

**Error Response (404)**:
```json
{
  "success": false,
  "error": "File not found"
}
```

**Error Response (500)**:
```json
{
  "success": false,
  "error": "Failed to delete file"
}
```

**Example using curl**:
```bash
curl -X DELETE http://localhost:5000/api/files/550e8400-e29b-41d4-a716-446655440000
```

---

## 🔗 5. GENERATE SHARE LINK

**Endpoint**: `POST /files/:fileId/share`

**Description**: Generate a shareable link for the file

**Parameters**:
```
fileId: string (required)
expiresIn: number (optional, seconds, default: 2592000 = 30 days)
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "shareToken": "abc123xyz789",
    "shareLink": "https://yourapp.com/share/abc123xyz789",
    "expiresAt": "2025-05-21T10:30:00Z",
    "expiresIn": 2592000
  }
}
```

**Example using curl**:
```bash
curl -X POST http://localhost:5000/api/files/550e8400-e29b-41d4-a716-446655440000/share
```

---

## 👁️ 6. GET FILE PREVIEW

**Endpoint**: `GET /files/:fileId/preview`

**Description**: Get a preview URL for the file (mainly for images)

**Parameters**:
```
fileId: string (required)
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "image.jpg",
    "fileType": "image/jpeg",
    "previewUrl": "https://akshit-file-storage-app.s3.ap-south-1.amazonaws.com/...",
    "canPreview": true
  }
}
```

**Non-previewable file (200 OK)**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "document.docx",
    "fileType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "canPreview": false,
    "message": "Preview not available for this file type"
  }
}
```

---

## 📊 7. GET FILE STATS

**Endpoint**: `GET /files/stats`

**Description**: Get overall storage statistics

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "totalFiles": 15,
    "totalSize": 5368709120,
    "totalSizeFormatted": "5.0 GB",
    "fileTypes": {
      "pdf": 5,
      "jpg": 7,
      "png": 2,
      "docx": 1
    },
    "averageFileSize": 357913941,
    "oldestFile": "2025-04-01T10:30:00Z",
    "newestFile": "2025-04-21T10:30:00Z"
  }
}
```

---

## ⚠️ ERROR RESPONSES

### Common Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Bad Request | Invalid parameters or missing required fields |
| 400 | File size exceeds limit | File is larger than 50MB |
| 400 | File type not allowed | File type is not in whitelist |
| 404 | File not found | Invalid fileId |
| 413 | Payload too large | Request body too large |
| 500 | Internal Server Error | Server error, check logs |
| 503 | Service Unavailable | S3 or DynamoDB temporarily unavailable |

---

## 🔄 RATE LIMITING

Currently no rate limiting implemented. Production deployment should include:
```
- Max 100 requests per minute per IP
- Max 10 uploads per minute
- Max 1GB total upload per day per IP
```

---

## 🔒 SECURITY HEADERS

All responses include security headers:
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

## 📝 RESPONSE FORMAT

All API responses follow this format:

**Success**:
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

**Error**:
```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2025-04-21T10:30:00Z"
}
```

---

## 🧪 TESTING WITH POSTMAN

1. Import collection from `docs/postman-collection.json` (to be created)
2. Set environment variable `API_BASE_URL=http://localhost:5000`
3. Test each endpoint with sample data

---

**Last Updated**: April 21, 2025
**API Version**: 1.0
