/**
 * API Service
 * Handles all HTTP requests to the backend
 */

import axios from 'axios';
import { API_BASE_URL } from '../utils/constants.js';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Upload file
 */
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      return percentCompleted;
    },
  });

  return response.data;
};

/**
 * Get all files
 */
export const getFiles = async (options = {}) => {
  const { sortBy = 'date', order = 'desc', search = null, limit = 100 } = options;

  const params = new URLSearchParams({
    sortBy,
    order,
    limit,
  });

  if (search) {
    params.append('search', search);
  }

  const response = await api.get(`/files/list?${params.toString()}`);
  return response.data;
};

/**
 * Get download URL for a file
 */
export const getDownloadUrl = async (fileId, uploadedAt, expiresIn = 3600) => {
  const params = new URLSearchParams({
    expiresIn,
    uploadedAt,
  });

  const response = await api.get(`/files/${fileId}/download?${params.toString()}`);
  return response.data;
};

/**
 * Delete a file
 */
export const deleteFile = async (fileId, uploadedAt) => {
  const params = new URLSearchParams({
    uploadedAt,
  });

  const response = await api.delete(`/files/${fileId}?${params.toString()}`);
  return response.data;
};

/**
 * Generate share link for a file
 */
export const generateShareLink = async (fileId, uploadedAt, expiresIn = 2592000) => {
  const params = new URLSearchParams({
    uploadedAt,
    expiresIn,
  });

  const response = await api.post(`/files/${fileId}/share?${params.toString()}`);
  return response.data;
};

/**
 * Get file statistics
 */
export const getFileStats = async () => {
  const response = await api.get('/files/stats');
  return response.data;
};

/**
 * Error handler
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const errorMessage = error.response.data?.error || 'An error occurred';
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request made but no response
      throw new Error('No response from server. Please check your connection.');
    } else {
      // Error in request setup
      throw new Error('Error: ' + error.message);
    }
  }
);

export default {
  uploadFile,
  getFiles,
  getDownloadUrl,
  deleteFile,
  generateShareLink,
  getFileStats,
};
