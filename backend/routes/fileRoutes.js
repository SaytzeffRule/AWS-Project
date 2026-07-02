/**
 * File Routes
 * Defines all file-related API endpoints
 */

import express from 'express';
import multer from 'multer';
import { uploadFile, getFiles, getDownloadUrl, deleteFile, generateShareLink, getFileStats } from '../controllers/fileController.js';
import { validateFileUpload, validateQueryParams } from '../middleware/validate.js';
import CONSTANTS from '../config/constants.js';

const router = express.Router();

// Configure multer for file uploads (store in memory)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: CONSTANTS.MAX_FILE_SIZE,
  },
});

// Routes
/**
 * Upload file
 */
router.post('/upload', upload.single('file'), validateFileUpload, uploadFile);

/**
 * Get all files
 */
router.get('/list', validateQueryParams, getFiles);

/**
 * Get file statistics
 */
router.get('/stats', getFileStats);

/**
 * Get download URL (before :fileId for proper routing)
 */
router.get('/:fileId/download', getDownloadUrl);

/**
 * Generate share link
 */
router.post('/:fileId/share', generateShareLink);

/**
 * Delete file
 */
router.delete('/:fileId', deleteFile);

export default router;
