/**
 * File Service
 * Business logic for file operations
 */

import s3Service from './s3Service.js';
import dynamoService from './dynamoService.js';
import {
  generateUniqueFileName,
  getFileExtension,
  getMimeType,
  getCurrentTimestamp,
  generateS3Key,
  formatTimestamp,
} from '../utils/helpers.js';
import { logger } from '../utils/logger.js';

class FileService {
  /**
   * Upload file - Main orchestration method
   */
  async uploadFile(buffer, originalFileName, userId = 'anonymous') {
    try {
      logger.info('Starting file upload', { originalFileName, size: buffer.length });

      // Generate unique file name and ID
      const { fileId, fileName } = generateUniqueFileName(originalFileName);
      const fileExtension = getFileExtension(originalFileName);
      const mimeType = getMimeType(fileExtension);
      const currentTimestamp = getCurrentTimestamp();
      const s3Key = generateS3Key(fileId, fileName);

      // Upload file to S3
      await s3Service.uploadFile(s3Key, buffer, mimeType);

      // Generate S3 URL
      const s3Url = s3Service.getS3Url(s3Key);

      // Save metadata to DynamoDB
      const fileMetadata = {
        fileId,
        fileName,
        originalName: originalFileName,
        fileSize: buffer.length,
        fileType: fileExtension,
        mimeType,
        s3Key,
        s3Url,
        uploadedAt: currentTimestamp,
        userId,
      };

      await dynamoService.saveFileMetadata(fileMetadata);

      logger.info('File uploaded successfully', { fileId, originalFileName });

      return {
        fileId,
        fileName,
        originalName: originalFileName,
        fileSize: buffer.length,
        fileType: fileExtension,
        uploadedAt: formatTimestamp(new Date(currentTimestamp * 1000)),
        s3Url,
        status: 'active',
      };
    } catch (error) {
      logger.error('File upload failed', { originalFileName, error: error.message });
      throw error;
    }
  }

  /**
   * Get all files with sorting and searching
   */
  async getAllFiles(options = {}) {
    try {
      const { sortBy = 'date', order = 'desc', search = null, userId = null } = options;

      logger.info('Fetching all files', { sortBy, order, search });

      let files = await dynamoService.getAllFiles({ userId });

      // Search filter
      if (search) {
        files = files.filter(
          (file) =>
            file.originalName.toLowerCase().includes(search.toLowerCase()) ||
            file.fileName.toLowerCase().includes(search.toLowerCase())
        );
      }

      // Sort files
      files = this.sortFiles(files, sortBy, order);

      logger.info('Files fetched and processed', { count: files.length });

      return files;
    } catch (error) {
      logger.error('Failed to fetch files', { error: error.message });
      throw error;
    }
  }

  /**
   * Get single file metadata
   */
  async getFile(fileId, uploadedAt) {
    try {
      logger.debug('Fetching file', { fileId });

      const file = await dynamoService.getFileMetadata(fileId, uploadedAt);

      if (!file) {
        throw new Error('File not found');
      }

      return file;
    } catch (error) {
      logger.error('Failed to fetch file', { fileId, error: error.message });
      throw error;
    }
  }

  /**
   * Get download URL for file
   */
  async getDownloadUrl(fileId, uploadedAt, expiresIn = 3600) {
    try {
      logger.info('Generating download URL', { fileId, expiresIn });

      const file = await this.getFile(fileId, uploadedAt);

      if (!file) {
        throw new Error('File not found');
      }

      const downloadUrl = await s3Service.getDownloadUrl(file.s3Key, expiresIn);

      // Update last accessed time
      await dynamoService.updateFileMetadata(fileId, uploadedAt, {
        lastAccessedAt: getCurrentTimestamp(),
      });

      return {
        fileId,
        fileName: file.originalName,
        downloadUrl,
        expiresAt: formatTimestamp(new Date(Date.now() + expiresIn * 1000)),
        expiresIn,
      };
    } catch (error) {
      logger.error('Failed to generate download URL', { fileId, error: error.message });
      throw error;
    }
  }

  /**
   * Delete file
   */
  async deleteFile(fileId, uploadedAt) {
    try {
      logger.info('Deleting file', { fileId });

      const file = await this.getFile(fileId, uploadedAt);

      if (!file) {
        throw new Error('File not found');
      }

      // Delete from S3
      await s3Service.deleteFile(file.s3Key);

      // Delete metadata from DynamoDB
      await dynamoService.deleteFileMetadata(fileId, uploadedAt);

      logger.info('File deleted successfully', { fileId });

      return {
        fileId,
        fileName: file.originalName,
        message: 'File deleted successfully',
      };
    } catch (error) {
      logger.error('Failed to delete file', { fileId, error: error.message });
      throw error;
    }
  }

  /**
   * Generate share link for file
   */
  async generateShareLink(fileId, uploadedAt, expiresIn = 2592000) {
    try {
      logger.info('Generating share link', { fileId });

      const file = await this.getFile(fileId, uploadedAt);

      if (!file) {
        throw new Error('File not found');
      }

      const shareToken = `share_${Math.random().toString(36).substr(2, 9)}`;
      const shareExpiresAt = getCurrentTimestamp() + expiresIn;

      await dynamoService.updateFileMetadata(fileId, uploadedAt, {
        shareToken,
        shareExpiresAt,
      });

      return {
        fileId,
        shareToken,
        shareLink: `https://yourapp.com/share/${shareToken}`,
        expiresAt: formatTimestamp(new Date(shareExpiresAt * 1000)),
        expiresIn,
      };
    } catch (error) {
      logger.error('Failed to generate share link', { fileId, error: error.message });
      throw error;
    }
  }

  /**
   * Sort files array
   */
  sortFiles(files, sortBy = 'date', order = 'desc') {
    const sorted = [...files];

    switch (sortBy) {
      case 'name':
        sorted.sort((a, b) =>
          a.originalName.localeCompare(b.originalName)
        );
        break;
      case 'size':
        sorted.sort((a, b) => a.fileSize - b.fileSize);
        break;
      case 'date':
      default:
        sorted.sort((a, b) => a.uploadedAt - b.uploadedAt);
    }

    if (order === 'asc') {
      return sorted;
    }
    return sorted.reverse();
  }

  /**
   * Get file statistics
   */
  async getFileStats() {
    try {
      logger.info('Generating file statistics');

      const files = await dynamoService.getAllFiles();

      const totalFiles = files.length;
      const totalSize = files.reduce((sum, file) => sum + file.fileSize, 0);

      const fileTypes = {};
      files.forEach((file) => {
        fileTypes[file.fileType] = (fileTypes[file.fileType] || 0) + 1;
      });

      return {
        totalFiles,
        totalSize,
        fileTypes,
        averageFileSize: totalFiles > 0 ? Math.round(totalSize / totalFiles) : 0,
      };
    } catch (error) {
      logger.error('Failed to generate statistics', { error: error.message });
      throw error;
    }
  }
}

export default new FileService();
