const express = require("express");
const router = express.Router();
const multer = require("multer");
const ctrl = require("../controllers/uploadController");
const {
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

// Upload single file
router.post("/file",
  authMiddleware,
  upload.single('file'),
  sanitizeInput,
  rateLimit(50, 60000), // 50 requests per minute
  ctrl.uploadFile
);

// Upload multiple files
router.post("/files",
  authMiddleware,
  upload.array('files', 10), // Max 10 files at once
  sanitizeInput,
  rateLimit(20, 60000), // 20 requests per minute
  ctrl.uploadMultipleFiles
);

// Upload image (with image-specific validation)
router.post("/image",
  authMiddleware,
  upload.single('image'),
  sanitizeInput,
  rateLimit(50, 60000),
  ctrl.uploadImage
);

// Delete file
router.delete("/file",
  authMiddleware,
  sanitizeInput,
  rateLimit(50, 60000),
  ctrl.deleteFile
);

// Delete multiple files
router.delete("/files",
  authMiddleware,
  sanitizeInput,
  rateLimit(20, 60000),
  ctrl.deleteMultipleFiles
);

// Get file metadata
router.get("/metadata",
  authMiddleware,
  ctrl.getFileMetadata
);

// List files in folder
router.get("/list",
  authMiddleware,
  ctrl.listFiles
);

// Get storage statistics (Admin only)
router.get("/stats",
  authMiddleware,
  requireAdmin,
  ctrl.getStorageStats
);

// Generate presigned URL
router.post("/presigned-url",
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.generatePresignedUrl
);

// Check if file exists
router.get("/exists",
  authMiddleware,
  ctrl.checkFileExists
);

module.exports = router;