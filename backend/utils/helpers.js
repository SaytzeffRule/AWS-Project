/**
 * Helper Functions
 * Utility functions for common operations
 */

import { v4 as uuidv4 } from 'uuid';
import CONSTANTS from '../config/constants.js';

/**
 * Generate unique file name
 * Combines UUID with original filename to ensure uniqueness
 */
export const generateUniqueFileName = (originalFileName) => {
  const fileId = uuidv4();
  const ext = originalFileName.split('.').pop();
  return {
    fileId,
    fileName: `${originalFileName.replace(`.${ext}`, '')}_${fileId}.${ext}`,
  };
};

/**
 * Get file extension from filename
 */
export const getFileExtension = (fileName) => {
  return fileName.split('.').pop().toLowerCase();
};

/**
 * Get MIME type for file
 */
export const getMimeType = (fileExtension) => {
  return CONSTANTS.MIME_TYPES[fileExtension] || 'application/octet-stream';
};

/**
 * Get file category (document, image, etc.)
 */
export const getFileCategory = (fileExtension) => {
  for (const [category, extensions] of Object.entries(CONSTANTS.FILE_CATEGORIES)) {
    if (extensions.includes(fileExtension)) {
      return category;
    }
  }
  return 'other';
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Format timestamp to ISO string
 */
export const formatTimestamp = (date = new Date()) => {
  return date.toISOString();
};

/**
 * Get current Unix timestamp
 */
export const getCurrentTimestamp = () => {
  return Math.floor(Date.now() / 1000);
};

/**
 * Validate file against constraints
 */
export const validateFile = (fileName, fileSize) => {
  const ext = getFileExtension(fileName);

  // Check file extension
  if (!CONSTANTS.ALLOWED_FILE_TYPES.includes(ext)) {
    return {
      valid: false,
      error: `File type not allowed. Allowed types: ${CONSTANTS.ALLOWED_FILE_TYPES.join(', ')}`,
    };
  }

  // Check file size
  if (fileSize > CONSTANTS.MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds ${formatFileSize(CONSTANTS.MAX_FILE_SIZE)} limit`,
    };
  }

  return { valid: true };
};

/**
 * Generate S3 object key
 */
export const generateS3Key = (fileId, fileName) => {
  return `files/${fileId}/${fileName}`;
};

/**
 * Sort files array
 */
export const sortFiles = (files, sortBy = 'date', order = 'desc') => {
  const sortedFiles = [...files];

  switch (sortBy) {
    case 'name':
      sortedFiles.sort((a, b) =>
        a.originalName.localeCompare(b.originalName)
      );
      break;
    case 'size':
      sortedFiles.sort((a, b) => a.fileSize - b.fileSize);
      break;
    case 'date':
    default:
      sortedFiles.sort((a, b) => a.uploadedAt - b.uploadedAt);
  }

  if (order === 'asc') {
    return sortedFiles;
  }
  return sortedFiles.reverse();
};

/**
 * Search files by name
 */
export const searchFiles = (files, searchTerm) => {
  if (!searchTerm) return files;

  const term = searchTerm.toLowerCase();
  return files.filter(
    (file) =>
      file.fileName.toLowerCase().includes(term) ||
      file.originalName.toLowerCase().includes(term)
  );
};

export default {
  generateUniqueFileName,
  getFileExtension,
  getMimeType,
  getFileCategory,
  formatFileSize,
  formatTimestamp,
  getCurrentTimestamp,
  validateFile,
  generateS3Key,
  sortFiles,
  searchFiles,
};
