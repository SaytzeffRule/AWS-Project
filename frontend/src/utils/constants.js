/**
 * Constants and Configuration
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Cloud File Storage';

export const ALLOWED_FILE_TYPES = ['pdf', 'jpg', 'jpeg', 'png', 'docx'];
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const FILE_ICONS = {
  pdf: '📄',
  jpg: '🖼️',
  jpeg: '🖼️',
  png: '🖼️',
  docx: '📝',
  doc: '📝',
  default: '📦',
};

export const FILE_COLORS = {
  pdf: 'from-red-500 to-red-600',
  jpg: 'from-yellow-500 to-yellow-600',
  jpeg: 'from-yellow-500 to-yellow-600',
  png: 'from-blue-500 to-blue-600',
  docx: 'from-blue-400 to-blue-500',
  doc: 'from-blue-400 to-blue-500',
  default: 'from-gray-500 to-gray-600',
};

export const SORT_OPTIONS = [
  { value: 'date', label: 'Date' },
  { value: 'name', label: 'Name' },
  { value: 'size', label: 'Size' },
];

export const ORDER_OPTIONS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

export default {
  API_BASE_URL,
  APP_NAME,
  ALLOWED_FILE_TYPES,
  MAX_FILE_SIZE,
  FILE_ICONS,
  FILE_COLORS,
  SORT_OPTIONS,
  ORDER_OPTIONS,
};
