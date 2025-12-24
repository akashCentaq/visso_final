const uploadService = require("../services/uploadService");

/**
 * Upload a single file
 */
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        msg: 'No file uploaded'
      });
    }

    const folder = req.body.folder || 'uploads';
    
    // Validate file size (e.g., max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        msg: 'File size exceeds maximum limit of 10MB'
      });
    }

    const result = await uploadService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      folder
    );

    res.status(200).json({
      success: true,
      msg: 'File uploaded successfully',
      file: result
    });
  } catch (err) {
    console.error('Error uploading file:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Upload multiple files
 */
exports.uploadMultipleFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        msg: 'No files uploaded'
      });
    }

    const folder = req.body.folder || 'uploads';
    const maxSize = 10 * 1024 * 1024; // 10MB per file

    // Validate file sizes
    const oversizedFiles = req.files.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      return res.status(400).json({
        success: false,
        msg: `${oversizedFiles.length} file(s) exceed maximum size of 10MB`
      });
    }

    const files = req.files.map(file => ({
      buffer: file.buffer,
      originalName: file.originalname,
      mimeType: file.mimetype
    }));

    const results = await uploadService.uploadMultipleFiles(files, folder);

    res.status(200).json({
      success: true,
      msg: 'Files uploaded successfully',
      count: results.length,
      files: results
    });
  } catch (err) {
    console.error('Error uploading files:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Upload image (with image-specific validations)
 */
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        msg: 'No image uploaded'
      });
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        msg: 'Invalid file type. Only JPEG, PNG, GIF, WEBP, and SVG images are allowed'
      });
    }

    // Validate file size (max 5MB for images)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        msg: 'Image size exceeds maximum limit of 5MB'
      });
    }

    const folder = req.body.folder || 'images';

    const result = await uploadService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      folder
    );

    res.status(200).json({
      success: true,
      msg: 'Image uploaded successfully',
      image: result
    });
  } catch (err) {
    console.error('Error uploading image:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Delete a file
 */
exports.deleteFile = async (req, res) => {
  try {
    const { fileUrl } = req.body;

    if (!fileUrl) {
      return res.status(400).json({
        success: false,
        msg: 'File URL is required'
      });
    }

    await uploadService.deleteFile(fileUrl);

    res.json({
      success: true,
      msg: 'File deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting file:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Delete multiple files
 */
exports.deleteMultipleFiles = async (req, res) => {
  try {
    const { fileUrls } = req.body;

    if (!fileUrls || !Array.isArray(fileUrls) || fileUrls.length === 0) {
      return res.status(400).json({
        success: false,
        msg: 'File URLs array is required'
      });
    }

    const result = await uploadService.deleteMultipleFiles(fileUrls);

    res.json({
      success: true,
      msg: `${result.deleted} file(s) deleted successfully`,
      ...result
    });
  } catch (err) {
    console.error('Error deleting files:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Get file metadata
 */
exports.getFileMetadata = async (req, res) => {
  try {
    const { fileUrl } = req.query;

    if (!fileUrl) {
      return res.status(400).json({
        success: false,
        msg: 'File URL is required'
      });
    }

    const metadata = await uploadService.getFileMetadata(fileUrl);

    res.json({
      success: true,
      metadata
    });
  } catch (err) {
    console.error('Error getting file metadata:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * List files in a folder
 */
exports.listFiles = async (req, res) => {
  try {
    const { folder } = req.query;
    const maxKeys = parseInt(req.query.maxKeys) || 1000;

    if (!folder) {
      return res.status(400).json({
        success: false,
        msg: 'Folder path is required'
      });
    }

    const files = await uploadService.listFiles(folder, maxKeys);

    res.json({
      success: true,
      count: files.length,
      files
    });
  } catch (err) {
    console.error('Error listing files:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Get storage statistics
 */
exports.getStorageStats = async (req, res) => {
  try {
    const { folder } = req.query;

    const stats = await uploadService.getStorageStats(folder || '');

    res.json({
      success: true,
      stats
    });
  } catch (err) {
    console.error('Error getting storage stats:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Generate presigned URL
 */
exports.generatePresignedUrl = async (req, res) => {
  try {
    const { key } = req.body;
    const expiresIn = parseInt(req.body.expiresIn) || 3600;

    if (!key) {
      return res.status(400).json({
        success: false,
        msg: 'File key is required'
      });
    }

    const url = await uploadService.generatePresignedUrl(key, expiresIn);

    res.json({
      success: true,
      url,
      expiresIn
    });
  } catch (err) {
    console.error('Error generating presigned URL:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Check if file exists
 */
exports.checkFileExists = async (req, res) => {
  try {
    const { fileUrl } = req.query;

    if (!fileUrl) {
      return res.status(400).json({
        success: false,
        msg: 'File URL is required'
      });
    }

    const exists = await uploadService.fileExists(fileUrl);

    res.json({
      success: true,
      exists
    });
  } catch (err) {
    console.error('Error checking file existence:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};