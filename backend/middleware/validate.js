/**
 * Validation Middleware
 * Validates incoming requests
 */

import { logger } from '../utils/logger.js';
import { validateFile } from '../utils/helpers.js';

/**
 * Validate file upload
 */
export const validateFileUpload = (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided',
      });
    }

    const { originalname, size } = req.file;

    // Validate file
    const validation = validateFile(originalname, size);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error,
      });
    }

    logger.debug('File validation passed', { filename: originalname, size });
    next();
  } catch (error) {
    logger.error('File validation error', { error: error.message });
    res.status(400).json({
      success: false,
      error: 'File validation failed',
    });
  }
};

/**
 * Validate query parameters
 */
export const validateQueryParams = (req, res, next) => {
  const { sortBy, order, limit } = req.query;

  // Validate sortBy
  if (sortBy && !['name', 'size', 'date'].includes(sortBy)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid sortBy parameter. Allowed: name, size, date',
    });
  }

  // Validate order
  if (order && !['asc', 'desc'].includes(order)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid order parameter. Allowed: asc, desc',
    });
  }

  // Validate limit
  if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 1000)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid limit. Must be between 1 and 1000',
    });
  }

  next();
};

export default { validateFileUpload, validateQueryParams };
