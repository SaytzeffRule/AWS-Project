/**
 * S3 Service
 * Handles all S3 operations: upload, download, delete
 */

import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../config/awsConfig.js';
import CONSTANTS from '../config/constants.js';
import { logger } from '../utils/logger.js';

class S3Service {
  /**
   * Upload file to S3
   */
  async uploadFile(s3Key, buffer, mimeType) {
    try {
      logger.debug('Uploading file to S3', { s3Key, size: buffer.length });

      const command = new PutObjectCommand({
        Bucket: CONSTANTS.S3_BUCKET,
        Key: s3Key,
        Body: buffer,
        ContentType: mimeType,
        ServerSideEncryption: 'AES256', // Encrypt at rest
      });

      await s3Client.send(command);

      logger.info('File uploaded to S3 successfully', { s3Key });
      return { success: true, s3Key };
    } catch (error) {
      logger.error('S3 upload failed', { s3Key, error: error.message });
      throw new Error(`Failed to upload file to S3: ${error.message}`);
    }
  }

  /**
   * Generate presigned URL for download
   */
  async getDownloadUrl(s3Key, expiresIn = CONSTANTS.PRESIGNED_URL_EXPIRY) {
    try {
      logger.debug('Generating presigned download URL', { s3Key, expiresIn });

      const command = new GetObjectCommand({
        Bucket: CONSTANTS.S3_BUCKET,
        Key: s3Key,
      });

      const url = await getSignedUrl(s3Client, command, { expiresIn });

      logger.debug('Presigned URL generated', { s3Key });
      return url;
    } catch (error) {
      logger.error('Failed to generate presigned URL', {
        s3Key,
        error: error.message,
      });
      throw new Error(
        `Failed to generate download URL: ${error.message}`
      );
    }
  }

  /**
   * Generate presigned URL for upload (for direct browser uploads)
   */
  async getUploadUrl(s3Key, mimeType, expiresIn = 300) {
    try {
      logger.debug('Generating presigned upload URL', { s3Key });

      const command = new PutObjectCommand({
        Bucket: CONSTANTS.S3_BUCKET,
        Key: s3Key,
        ContentType: mimeType,
      });

      const url = await getSignedUrl(s3Client, command, { expiresIn });

      logger.debug('Upload URL generated', { s3Key });
      return url;
    } catch (error) {
      logger.error('Failed to generate upload URL', {
        s3Key,
        error: error.message,
      });
      throw new Error(`Failed to generate upload URL: ${error.message}`);
    }
  }

  /**
   * Delete file from S3
   */
  async deleteFile(s3Key) {
    try {
      logger.debug('Deleting file from S3', { s3Key });

      const command = new DeleteObjectCommand({
        Bucket: CONSTANTS.S3_BUCKET,
        Key: s3Key,
      });

      await s3Client.send(command);

      logger.info('File deleted from S3', { s3Key });
      return { success: true };
    } catch (error) {
      logger.error('Failed to delete file from S3', {
        s3Key,
        error: error.message,
      });
      throw new Error(`Failed to delete file from S3: ${error.message}`);
    }
  }

  /**
   * Get S3 object URL (for viewing in browser)
   */
  getS3Url(s3Key) {
    return `https://${CONSTANTS.S3_BUCKET}.s3.${CONSTANTS.AWS_REGION}.amazonaws.com/${s3Key}`;
  }
}

export default new S3Service();
