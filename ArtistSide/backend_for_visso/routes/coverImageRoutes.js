const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/coverImageController");
const { imageUpload, handleMulterError } = require("../config/multerConfig");
const {
  authMiddleware,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get cover image for an order
router.get("/:orderId", 
  authMiddleware,
  ctrl.getCoverImage
);

// Add cover image to an order (URL method - image already uploaded)
router.post("/:orderId", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.addCoverImage
);

// Upload and add cover image in one step (Direct upload method)
router.post("/:orderId/upload", 
  authMiddleware,
  imageUpload.single('image'),
  handleMulterError,
  rateLimit(50, 60000),
  ctrl.uploadAndAddCoverImage
);

// Update cover image for an order (URL method - image already uploaded)
router.put("/:orderId", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateCoverImage
);

// Upload and update cover image in one step (Direct upload method)
router.put("/:orderId/upload", 
  authMiddleware,
  imageUpload.single('image'),
  handleMulterError,
  rateLimit(50, 60000),
  ctrl.uploadAndUpdateCoverImage
);

// Delete cover image for an order
router.delete("/:orderId", 
  authMiddleware,
  rateLimit(50, 60000),
  ctrl.deleteCoverImage
);

module.exports = router;