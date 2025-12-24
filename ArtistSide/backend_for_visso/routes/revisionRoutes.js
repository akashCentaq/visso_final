const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/revisionController");
const { authMiddleware, requireRole, requireAdmin, sanitizeInput } = require("../middleware/authMiddleware");

// Webhook endpoint to receive external revision requests (no auth required, should use API key in production)
router.post("/webhook", 
  sanitizeInput,
  ctrl.receiveRevision
);

// Get unconverted external orders and revisions
router.get("/externalAndRevision", 
  authMiddleware,
  ctrl.getUnconvertedExternalOrdersAndRevisions
);

// Convert revision request to order
router.post("/:id/convert", 
  authMiddleware,
  requireAdmin,
  ctrl.convertToOrder
);

// Get all revision requests (role-based access)
router.get("/", 
  authMiddleware,
  ctrl.getRevisionRequests
);

// Get a single revision request by ID
router.get("/:id", 
  authMiddleware,
  ctrl.getRevisionRequest
);

// Get revision requests by order ID
router.get("/order/:orderId", 
  authMiddleware,
  ctrl.getRevisionRequestsByOrder
);

// Get revision requests by external order ID
router.get("/external-order/:externalOrderId", 
  authMiddleware,
  ctrl.getRevisionRequestsByExternalOrder
);

// Get revision requests by service ID
router.get("/service/:serviceId", 
  authMiddleware,
  ctrl.getRevisionRequestsByService
);

// Create a new revision request
router.post("/", 
  authMiddleware,
  ctrl.createRevisionRequest
);

// Update a revision request
router.put("/:id", 
  authMiddleware,
  ctrl.updateRevisionRequest
);

// Delete a revision request
router.delete("/:id", 
  authMiddleware,
  requireAdmin,
  ctrl.deleteRevisionRequest
);

// Create a revision file
router.post("/:revisionRequestId/files", 
  authMiddleware,
  ctrl.createRevisionFile
);

// Delete a revision file
router.delete("/files/:id", 
  authMiddleware,
  ctrl.deleteRevisionFile
);

// Create a revision reference link
router.post("/:revisionRequestId/reference-links", 
  authMiddleware,
  ctrl.createRevisionReferenceLink
);

// Delete a revision reference link
router.delete("/reference-links/:id", 
  authMiddleware,
  ctrl.deleteRevisionReferenceLink
);

module.exports = router;
