/**
 * DynamoDB Service
 * Handles all DynamoDB operations: create, read, update, delete metadata
 */

import {
  PutCommand,
  GetCommand,
  DeleteCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { dynamoDBClient } from '../config/awsConfig.js';
import CONSTANTS from '../config/constants.js';
import { logger } from '../utils/logger.js';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

// Create document client for easier DynamoDB operations
const docClient = DynamoDBDocumentClient.from(dynamoDBClient, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

class DynamoDBService {
  /**
   * Store file metadata in DynamoDB
   */
  async saveFileMetadata(fileData) {
    try {
      logger.debug('Saving file metadata to DynamoDB', { fileId: fileData.fileId });

      const params = {
        TableName: CONSTANTS.DYNAMODB_TABLE,
        Item: {
          fileId: fileData.fileId,
          uploadedAt: fileData.uploadedAt,
          fileName: fileData.fileName,
          originalName: fileData.originalName,
          fileSize: fileData.fileSize,
          fileType: fileData.fileType,
          mimeType: fileData.mimeType,
          s3Key: fileData.s3Key,
          s3Url: fileData.s3Url,
          userId: fileData.userId || 'anonymous',
          status: CONSTANTS.FILE_STATUS.ACTIVE,
          createdAt: fileData.uploadedAt,
          lastAccessedAt: fileData.uploadedAt,
          isPublic: false,
          shareToken: null,
          shareExpiresAt: null,
          tags: fileData.tags || [],
        },
      };

      await docClient.send(new PutCommand(params));

      logger.info('File metadata saved to DynamoDB', { fileId: fileData.fileId });
      return { success: true };
    } catch (error) {
      logger.error('Failed to save file metadata', {
        fileId: fileData.fileId,
        error: error.message,
      });
      throw new Error(`Failed to save file metadata: ${error.message}`);
    }
  }

  /**
   * Get single file metadata by ID
   */
  async getFileMetadata(fileId, uploadedAt) {
    try {
      logger.debug('Fetching file metadata', { fileId });

      const params = {
        TableName: CONSTANTS.DYNAMODB_TABLE,
        Key: {
          fileId,
          uploadedAt,
        },
      };

      const result = await docClient.send(new GetCommand(params));

      if (!result.Item) {
        logger.warn('File not found', { fileId });
        return null;
      }

      logger.debug('File metadata retrieved', { fileId });
      return result.Item;
    } catch (error) {
      logger.error('Failed to fetch file metadata', {
        fileId,
        error: error.message,
      });
      throw new Error(`Failed to fetch file metadata: ${error.message}`);
    }
  }

  /**
   * Get all files with optional filters
   */
  async getAllFiles(options = {}) {
    try {
      const { limit = CONSTANTS.DYNAMODB_SCAN_LIMIT, userId = null } = options;

      logger.debug('Fetching all files from DynamoDB', { limit, userId });

      const params = {
        TableName: CONSTANTS.DYNAMODB_TABLE,
        Limit: limit,
        FilterExpression: 'attribute_exists(fileId) AND #status = :status',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': CONSTANTS.FILE_STATUS.ACTIVE,
        },
      };

      // If userId is provided, filter by userId
      if (userId) {
        params.FilterExpression += ' AND userId = :userId';
        params.ExpressionAttributeValues[':userId'] = userId;
      }

      const result = await docClient.send(new ScanCommand(params));

      logger.info('Files retrieved from DynamoDB', { count: result.Items.length });
      return result.Items || [];
    } catch (error) {
      logger.error('Failed to fetch files', { error: error.message });
      throw new Error(`Failed to fetch files: ${error.message}`);
    }
  }

  /**
   * Delete file metadata from DynamoDB
   */
  async deleteFileMetadata(fileId, uploadedAt) {
    try {
      logger.debug('Deleting file metadata from DynamoDB', { fileId });

      const params = {
        TableName: CONSTANTS.DYNAMODB_TABLE,
        Key: {
          fileId,
          uploadedAt,
        },
      };

      await docClient.send(new DeleteCommand(params));

      logger.info('File metadata deleted from DynamoDB', { fileId });
      return { success: true };
    } catch (error) {
      logger.error('Failed to delete file metadata', {
        fileId,
        error: error.message,
      });
      throw new Error(`Failed to delete file metadata: ${error.message}`);
    }
  }

  /**
   * Update file metadata
   */
  async updateFileMetadata(fileId, uploadedAt, updates) {
    try {
      logger.debug('Updating file metadata', { fileId, updates });

      const params = {
        TableName: CONSTANTS.DYNAMODB_TABLE,
        Key: {
          fileId,
          uploadedAt,
        },
        UpdateExpression: 'SET ' + Object.keys(updates).map((key) => `${key} = :${key}`).join(', '),
        ExpressionAttributeValues: Object.fromEntries(
          Object.entries(updates).map(([key, value]) => [`:${key}`, value])
        ),
        ReturnValues: 'ALL_NEW',
      };

      const result = await docClient.send(new UpdateCommand(params));

      logger.info('File metadata updated', { fileId });
      return result.Attributes;
    } catch (error) {
      logger.error('Failed to update file metadata', {
        fileId,
        error: error.message,
      });
      throw new Error(`Failed to update file metadata: ${error.message}`);
    }
  }
}

export default new DynamoDBService();
