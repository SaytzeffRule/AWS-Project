/**
 * AWS Configuration
 * Initializes AWS SDK clients for S3 and DynamoDB
 */

import { S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const region = process.env.AWS_REGION || 'ap-south-1';

/**
 * S3 Client - For file storage operations
 */
export const s3Client = new S3Client({
  region,
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      }
    : undefined, // Use default credential chain (EC2 IAM role, ~/.aws/credentials, etc.)
});

/**
 * DynamoDB Client - For metadata storage
 */
export const dynamoDBClient = new DynamoDBClient({
  region,
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      }
    : undefined,
});

export { region };
