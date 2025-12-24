const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure Digital Ocean Spaces (S3-compatible)
const spacesEndpoint = new AWS.Endpoint(process.env.DO_SPACES_ENDPOINT);
const s3 = new AWS.S3({
  endpoint: spacesEndpoint,
  accessKeyId: process.env.DO_SPACES_KEY,
  secretAccessKey: process.env.DO_SPACES_SECRET,
  region: process.env.DO_SPACES_REGION || 'nyc3'
});

const BUCKET_NAME = process.env.DO_SPACES_BUCKET;

/**
 * Upload a single file to Digital Ocean Spaces
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} originalName - Original filename
 * @param {string} mimeType - File MIME type
 * @param {string} folder - Folder path in bucket (e.g., 'orders/cover-images')
 * @returns {Promise<Object>} Upload result with URL and metadata
 */
exports.uploadFile = async (fileBuffer, originalName, mimeType, folder = 'uploads') => {
  try {
    // Generate unique filename
    const fileExtension = originalName.split('.').pop();
    const uniqueFileName = `${folder}/${uuidv4()}-${Date.now()}.${fileExtension}`;

    const params = {
      Bucket: BUCKET_NAME,
      Key: uniqueFileName,
      Body: fileBuffer,
      ACL: 'public-read',
      ContentType: mimeType,
      CacheControl: 'max-age=31536000', // Cache for 1 year
    };

    const uploadResult = await s3.upload(params).promise();

    return {
      success: true,
      imageUrl: uploadResult.Location,
      imageName: originalName,
      fileSize: fileBuffer.length,
      mimeType: mimeType,
      key: uniqueFileName
    };
  } catch (error) {
    console.error('Error uploading file to Digital Ocean Spaces:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Upload multiple files to Digital Ocean Spaces
 * @param {Array} files - Array of file objects with buffer, name, and mimeType
 * @param {string} folder - Folder path in bucket
 * @returns {Promise<Array>} Array of upload results
 */
exports.uploadMultipleFiles = async (files, folder = 'uploads') => {
  try {
    const uploadPromises = files.map(file =>
      this.uploadFile(file.buffer, file.originalName, file.mimeType, folder)
    );

    const results = await Promise.all(uploadPromises);
    return results;
  } catch (error) {
    console.error('Error uploading multiple files:', error);
    throw new Error(`Failed to upload files: ${error.message}`);
  }
};

/**
 * Delete a file from Digital Ocean Spaces
 * @param {string} fileUrl - Full URL of the file to delete
 * @returns {Promise<boolean>} Success status
 */
exports.deleteFile = async (fileUrl) => {
  try {
    // Extract key from URL
    const url = new URL(fileUrl);
    const key = url.pathname.substring(1); // Remove leading slash

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    await s3.deleteObject(params).promise();
    return true;
  } catch (error) {
    console.error('Error deleting file from Digital Ocean Spaces:', error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

/**
 * Delete multiple files from Digital Ocean Spaces
 * @param {Array<string>} fileUrls - Array of file URLs to delete
 * @returns {Promise<Object>} Deletion results
 */
exports.deleteMultipleFiles = async (fileUrls) => {
  try {
    // Extract keys from URLs
    const objects = fileUrls.map(url => {
      const urlObj = new URL(url);
      return { Key: urlObj.pathname.substring(1) };
    });

    const params = {
      Bucket: BUCKET_NAME,
      Delete: {
        Objects: objects,
        Quiet: false
      }
    };

    const result = await s3.deleteObjects(params).promise();
    
    return {
      success: true,
      deleted: result.Deleted?.length || 0,
      errors: result.Errors || []
    };
  } catch (error) {
    console.error('Error deleting multiple files:', error);
    throw new Error(`Failed to delete files: ${error.message}`);
  }
};

/**
 * Check if file exists in Digital Ocean Spaces
 * @param {string} fileUrl - Full URL of the file
 * @returns {Promise<boolean>} True if file exists
 */
exports.fileExists = async (fileUrl) => {
  try {
    const url = new URL(fileUrl);
    const key = url.pathname.substring(1);

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    await s3.headObject(params).promise();
    return true;
  } catch (error) {
    if (error.code === 'NotFound') {
      return false;
    }
    throw error;
  }
};

/**
 * Get file metadata from Digital Ocean Spaces
 * @param {string} fileUrl - Full URL of the file
 * @returns {Promise<Object>} File metadata
 */
exports.getFileMetadata = async (fileUrl) => {
  try {
    const url = new URL(fileUrl);
    const key = url.pathname.substring(1);

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    const metadata = await s3.headObject(params).promise();
    
    return {
      contentType: metadata.ContentType,
      contentLength: metadata.ContentLength,
      lastModified: metadata.LastModified,
      etag: metadata.ETag
    };
  } catch (error) {
    console.error('Error getting file metadata:', error);
    throw new Error(`Failed to get file metadata: ${error.message}`);
  }
};

/**
 * Generate a presigned URL for temporary access to a private file
 * @param {string} key - File key in bucket
 * @param {number} expiresIn - URL expiration time in seconds (default: 3600)
 * @returns {Promise<string>} Presigned URL
 */
exports.generatePresignedUrl = async (key, expiresIn = 3600) => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Expires: expiresIn
    };

    const url = await s3.getSignedUrlPromise('getObject', params);
    return url;
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    throw new Error(`Failed to generate presigned URL: ${error.message}`);
  }
};

/**
 * List files in a specific folder
 * @param {string} folder - Folder path
 * @param {number} maxKeys - Maximum number of keys to return
 * @returns {Promise<Array>} Array of file objects
 */
exports.listFiles = async (folder, maxKeys = 1000) => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      Prefix: folder,
      MaxKeys: maxKeys
    };

    const data = await s3.listObjectsV2(params).promise();
    
    return data.Contents.map(item => ({
      key: item.Key,
      size: item.Size,
      lastModified: item.LastModified,
      url: `https://${BUCKET_NAME}.${process.env.DO_SPACES_ENDPOINT}/${item.Key}`
    }));
  } catch (error) {
    console.error('Error listing files:', error);
    throw new Error(`Failed to list files: ${error.message}`);
  }
};

/**
 * Copy a file within Digital Ocean Spaces
 * @param {string} sourceKey - Source file key
 * @param {string} destinationKey - Destination file key
 * @returns {Promise<Object>} Copy result
 */
exports.copyFile = async (sourceKey, destinationKey) => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      CopySource: `${BUCKET_NAME}/${sourceKey}`,
      Key: destinationKey,
      ACL: 'public-read'
    };

    const result = await s3.copyObject(params).promise();
    
    return {
      success: true,
      url: `https://${BUCKET_NAME}.${process.env.DO_SPACES_ENDPOINT}/${destinationKey}`,
      etag: result.CopyObjectResult.ETag
    };
  } catch (error) {
    console.error('Error copying file:', error);
    throw new Error(`Failed to copy file: ${error.message}`);
  }
};

/**
 * Get storage usage statistics
 * @param {string} folder - Folder to analyze (optional)
 * @returns {Promise<Object>} Storage statistics
 */
exports.getStorageStats = async (folder = '') => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      Prefix: folder
    };

    const data = await s3.listObjectsV2(params).promise();
    
    const totalSize = data.Contents.reduce((sum, item) => sum + item.Size, 0);
    const fileCount = data.Contents.length;
    
    return {
      fileCount,
      totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
      totalSizeGB: (totalSize / (1024 * 1024 * 1024)).toFixed(2)
    };
  } catch (error) {
    console.error('Error getting storage stats:', error);
    throw new Error(`Failed to get storage stats: ${error.message}`);
  }
};

module.exports = exports;