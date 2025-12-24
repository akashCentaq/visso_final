const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/externalOrderController");
const {
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit,
  apiKeyAuth
} = require("../middleware/authMiddleware");

// Webhook endpoint to receive external orders (no auth required, should use API key in production)
router.post("/webhook", 
  sanitizeInput,
  ctrl.receiveOrder
);

// Mark orders as UPLOADED via API key (for external server)
router.post("/mark-uploaded",
  apiKeyAuth,
  sanitizeInput,
  ctrl.markAsUploaded
);

// Get all external orders (admin only)
router.get("/", 
  authMiddleware,
  requireAdmin,
  ctrl.getExternalOrders
);

// Get single external order (admin only)
router.get("/:id", 
  authMiddleware,
  requireAdmin,
  ctrl.getExternalOrder
);

// Get order version mapping for external order
router.get("/:id/versions", 
  ctrl.getOrderVersionMapping
);

// Add comment to external order (admin only)
router.post("/:id/comments", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.addComment
);

// Update external order status (admin only)
router.patch("/:id/status", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateStatus
);

// Convert external order to regular order (admin only)
router.post("/:id/convert", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.convertToOrder
);

module.exports = router;