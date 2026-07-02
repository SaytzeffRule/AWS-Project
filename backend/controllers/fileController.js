/**
 * File Controller
 * Handles file-related HTTP requests
 */

import fileService from '../services/fileService.js';
import { logger } from '../utils/logger.js';

/**
 * Upload file
 * POST /api/files/upload
 */
export const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided',
      });
    }

    logger.info('File upload request received', {
      fileName: req.file.originalname,
      size: req.file.size,
    });

    const result = await fileService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.query.userId || 'anonymous'
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Upload file error', { error: error.message });
    next(error);
  }
};

/**
 * Get all files
 * GET /api/files/list
 */
export const getFiles = async (req, res, next) => {
  try {
    const { sortBy = 'date', order = 'desc', search = null, userId = null } = req.query;

    logger.info('Get files request', { sortBy, order, search });

    const files = await fileService.getAllFiles({
      sortBy,
      order,
      search,
      userId,
    });

    res.status(200).json({
      success: true,
      data: {
        files,
        count: files.length,
        sortedBy: sortBy,
        order,
      },
    });
  } catch (error) {
    logger.error('Get files error', { error: error.message });
    next(error);
  }
};

/**
 * Get download URL
 * GET /api/files/:fileId/download
 */
export const getDownloadUrl = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const { expiresIn = 3600 } = req.query;

    logger.info('Download URL request', { fileId });

    const result = await fileService.getDownloadUrl(
      fileId,
      parseInt(expiresIn)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Get download URL error', { error: error.message });
    if (error.message.includes('File not found')) {
      return res.status(404).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
};

/**
 * Delete file
 * DELETE /api/files/:fileId
 */
export const deleteFile = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const { uploadedAt } = req.query;

    if (!uploadedAt) {
      return res.status(400).json({
        success: false,
        error: 'uploadedAt parameter is required',
      });
    }

    logger.info('Delete file request', { fileId });

    const result = await fileService.deleteFile(fileId, parseInt(uploadedAt));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Delete file error', { error: error.message });
    if (error.message.includes('File not found')) {
      return res.status(404).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
};

/**
 * Generate share link
 * POST /api/files/:fileId/share
 */
export const generateShareLink = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const { uploadedAt, expiresIn = 2592000 } = req.query;

    if (!uploadedAt) {
      return res.status(400).json({
        success: false,
        error: 'uploadedAt parameter is required',
      });
    }

    logger.info('Generate share link request', { fileId });

    const result = await fileService.generateShareLink(
      fileId,
      parseInt(uploadedAt),
      parseInt(expiresIn)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Generate share link error', { error: error.message });
    if (error.message.includes('File not found')) {
      return res.status(404).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
};

/**
 * Get file statistics
 * GET /api/files/stats
 */
export const getFileStats = async (req, res, next) => {
  try {
    logger.info('Get file stats request');

    const stats = await fileService.getFileStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error('Get file stats error', { error: error.message });
    next(error);
  }
};

export default {
  uploadFile,
  getFiles,
  getDownloadUrl,
  deleteFile,
  generateShareLink,
  getFileStats,
};
