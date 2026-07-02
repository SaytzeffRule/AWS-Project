
/**
 * Main Server File
 * Express server setup and initialization
 */

// Load environment variables FIRST - BEFORE any other imports
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'express-async-errors';
import fileRoutes from './routes/fileRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';
import CONSTANTS from './config/constants.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Debug: Verify environment variables loaded correctly
console.log('🔍 DEBUG - Environment Variables:');
console.log('   process.env.AWS_S3_BUCKET:', process.env.AWS_S3_BUCKET);
console.log('   CONSTANTS.S3_BUCKET:', CONSTANTS.S3_BUCKET);
console.log('   process.env.AWS_REGION:', process.env.AWS_REGION);
console.log('   CONSTANTS.AWS_REGION:', CONSTANTS.AWS_REGION);

// ===== MIDDLEWARE =====

// Security headers
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ===== ROUTES =====

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/files', fileRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Cloud File Storage API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      upload: 'POST /api/files/upload',
      list: 'GET /api/files/list',
      download: 'GET /api/files/:fileId/download',
      delete: 'DELETE /api/files/:fileId',
      share: 'POST /api/files/:fileId/share',
      stats: 'GET /api/files/stats',
    },
  });
});

// ===== ERROR HANDLING =====

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// ===== SERVER START =====

app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📁 AWS Region: ${process.env.AWS_REGION}`);
  logger.info(`🪣 S3 Bucket: ${process.env.AWS_S3_BUCKET}`);
  logger.info(`📊 DynamoDB Table: ${process.env.AWS_DYNAMODB_TABLE}`);
  logger.info(`🔓 CORS Origin: ${process.env.FRONTEND_URL || 'ALL'}`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

export default app;
