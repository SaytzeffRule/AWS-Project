/**
 * Error Handler Middleware
 * Centralized error handling for all routes
 */

import { logger } from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Default to 500 server error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle specific error types
  if (err.message.includes('File not found')) {
    statusCode = 404;
  } else if (err.message.includes('File type not allowed')) {
    statusCode = 400;
  } else if (err.message.includes('File size exceeds')) {
    statusCode = 413;
  } else if (err.message.includes('Payload too large')) {
    statusCode = 413;
  }

  // Don't expose internal error details in production
  if (process.env.NODE_ENV === 'production') {
    if (statusCode === 500) {
      message = 'Internal server error';
    }
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
  });
};

/**
 * 404 Not Found Middleware
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Resource not found',
    path: req.path,
  });
};

export default { errorHandler, notFoundHandler };
