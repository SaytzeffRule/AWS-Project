/**
 * Application Constants
 */

export const CONSTANTS = {
  // File constraints
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || '52428800'), // 50MB
  ALLOWED_FILE_TYPES: (process.env.ALLOWED_FILE_TYPES || 'pdf,jpg,png,docx')
    .split(',')
    .map((type) => type.trim()),

  // MIME type mapping
  MIME_TYPES: {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },

  // File type categories
  FILE_CATEGORIES: {
    document: ['pdf', 'docx'],
    image: ['jpg', 'jpeg', 'png'],
  },

  // AWS
  AWS_REGION: process.env.AWS_REGION || 'ap-south-1',
  S3_BUCKET: process.env.AWS_S3_BUCKET || 'akshit-file-storage-files',
  DYNAMODB_TABLE: process.env.AWS_DYNAMODB_TABLE || 'Files',
  PRESIGNED_URL_EXPIRY: parseInt(process.env.PRESIGNED_URL_EXPIRY || '3600'), // 1 hour

  // DynamoDB
  DYNAMODB_SCAN_LIMIT: parseInt(process.env.DYNAMODB_SCAN_LIMIT || '100'),

  // File status
  FILE_STATUS: {
    ACTIVE: 'active',
    DELETED: 'deleted',
    ARCHIVED: 'archived',
  },

  // API Response
  RESPONSE_MESSAGES: {
    SUCCESS: 'Operation successful',
    FILE_UPLOADED: 'File uploaded successfully',
    FILE_DELETED: 'File deleted successfully',
    FILE_NOT_FOUND: 'File not found',
    INVALID_FILE_TYPE: 'File type not allowed',
    FILE_TOO_LARGE: 'File size exceeds maximum limit',
    INTERNAL_ERROR: 'Internal server error',
  },
};

export default CONSTANTS;
