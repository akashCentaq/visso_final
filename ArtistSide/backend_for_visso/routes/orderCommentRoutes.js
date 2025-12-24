const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/orderCommentController");
const {
  authMiddleware,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");
const { generalUpload, handleMulterError } = require("../config/multerConfig");

// Get all comments for an order
router.get("/order/:orderId", 
  authMiddleware,
  ctrl.getOrderComments
);

// Get a specific comment by ID
router.get("/:id", 
  authMiddleware,
  ctrl.getCommentById
);

// Create a new comment on an order (with optional file attachments)
router.post("/", 
  authMiddleware,
  generalUpload.array('attachments', 5), // Allow up to 5 attachments
  handleMulterError,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createComment
);

// Update a comment (only comment author can update)
router.put("/:id", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateComment
);

// Delete a comment (comment author or admin can delete)
router.delete("/:id", 
  authMiddleware,
  rateLimit(50, 60000),
  ctrl.deleteComment
);

// Add attachment to existing comment
router.post("/:commentId/attachments", 
  authMiddleware,
  generalUpload.single('attachment'),
  handleMulterError,
  rateLimit(100, 60000),
  ctrl.addAttachment
);

// Get specific attachment
router.get("/attachments/:id", 
  authMiddleware,
  ctrl.getAttachment
);

// Delete attachment
router.delete("/attachments/:id", 
  authMiddleware,
  rateLimit(50, 60000),
  ctrl.deleteAttachment
);

module.exports = router;