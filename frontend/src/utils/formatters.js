/**
 * Formatter Utilities
 */

import { formatDistanceToNow } from 'date-fns';

/**
 * Format file size to human readable format
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Format timestamp to relative time (e.g., "2 days ago")
 */
export const formatRelativeTime = (timestamp) => {
  try {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp * 1000);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    return 'Unknown date';
  }
};

/**
 * Format timestamp to display date (e.g., "Jan 21, 2025")
 */
export const formatDate = (timestamp) => {
  try {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return 'Unknown date';
  }
};

/**
 * Get file extension
 */
export const getFileExtension = (fileName) => {
  return fileName.split('.').pop().toLowerCase();
};

export default {
  formatFileSize,
  formatRelativeTime,
  formatDate,
  getFileExtension,
};
