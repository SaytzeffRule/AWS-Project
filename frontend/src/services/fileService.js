/**
 * File Service
 * Frontend business logic for file operations
 */

import * as apiService from './api.js';

export const fileService = {
  /**
   * Upload file with progress tracking
   */
  uploadFile: async (file, onProgress) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();

      // Progress event
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentCompleted = Math.round((e.loaded * 100) / e.total);
            onProgress(percentCompleted);
          }
        });
      }

      // Use axios for consistency
      return await apiService.uploadFile(file);
    } catch (error) {
      throw new Error(`Upload failed: ${error.message}`);
    }
  },

  /**
   * Fetch all files
   */
  fetchFiles: async (options = {}) => {
    try {
      const response = await apiService.getFiles(options);
      return response.data.files || [];
    } catch (error) {
      throw new Error(`Failed to fetch files: ${error.message}`);
    }
  },

  /**
   * Download file
   */
  downloadFile: async (fileId, uploadedAt, fileName) => {
    try {
      const response = await apiService.getDownloadUrl(fileId, uploadedAt);
      const downloadUrl = response.data.downloadUrl;

      // Create a temporary link and trigger download
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.target = '_blank';
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      return response.data;
    } catch (error) {
      throw new Error(`Download failed: ${error.message}`);
    }
  },

  /**
   * Delete file
   */
  deleteFile: async (fileId, uploadedAt) => {
    try {
      const response = await apiService.deleteFile(fileId, uploadedAt);
      return response.data;
    } catch (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
  },

  /**
   * Generate and copy share link
   */
  shareFile: async (fileId, uploadedAt) => {
    try {
      const response = await apiService.generateShareLink(fileId, uploadedAt);
      const shareLink = response.data.shareLink;

      // Copy to clipboard
      await navigator.clipboard.writeText(shareLink);

      return {
        ...response.data,
        copied: true,
      };
    } catch (error) {
      throw new Error(`Share failed: ${error.message}`);
    }
  },

  /**
   * Get file statistics
   */
  getStats: async () => {
    try {
      const response = await apiService.getFileStats();
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch statistics: ${error.message}`);
    }
  },
};

export default fileService;
