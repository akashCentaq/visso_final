const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/orderController");
const {
  authMiddleware,
  requireRole,
  requireClient,
  requireAdmin,
  verifyOrderAccess,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all orders (admin and artists see all in org, clients see their own)
router.get("/", 
  authMiddleware,
  ctrl.getOrders
);

// Get an order by ID (role-based access)
router.get("/:id", 
  authMiddleware,
  ctrl.getOrder
);

// Get orders by client ID (admin or the client themselves)
router.get("/client/:clientId", 
  authMiddleware,
  ctrl.getClientOrders
);

// Get orders by artist ID (admin or the artist themselves)
router.get("/artist/:artistId", 
  authMiddleware,
  ctrl.getArtistOrders
);

// Get orders by list ID (user must have access to the list)
router.get("/list/:listId", 
  authMiddleware,
  ctrl.getListOrders
);

// Get orders by workflow ID
router.get("/workflow/:workflowId", 
  authMiddleware,
  ctrl.getWorkflowOrders
);

// Get orders by stage ID
router.get("/stage/:stageId", 
  authMiddleware,
  ctrl.getStageOrders
);

// Get orders by workflow ID and stage ID
router.get("/workflow/:workflowId/stage/:stageId", 
  authMiddleware,
  ctrl.getWorkflowStageOrders
);

// Create a new order (clients only)
router.post("/", 
  authMiddleware,
  requireClient,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createOrder
);

// Update an order (must have access to order)
router.put("/:id", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateOrder
);

// Delete an order (admin only)
router.delete("/:id", 
  authMiddleware,
  requireAdmin,
  rateLimit(50, 60000),
  ctrl.deleteOrder
);

// Assign artist to an order (admin only)
router.patch("/:id/assign", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.assignArtist
);

// Assign workflow to an order (admin only)
router.patch("/:id/workflow", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.assignWorkflow
);

// Schedule an order (admin or artist assigned to order)
router.patch("/:id/schedule", 
  authMiddleware,
  requireRole('ADMIN', 'ARTIST'),
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.scheduleOrder
);

// Add order to a list (list owners can add orders)
router.patch("/:id/addToList", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.addToList
);

// Remove order from a list (more flexible permissions - list owners can remove)
router.patch("/:id/removeFromList", 
  authMiddleware,
  rateLimit(100, 60000),
  ctrl.removeFromList
);

// Get complete order details (order + external order + all related data)
router.get("/:id/complete", 
  authMiddleware,
  ctrl.getCompleteOrderDetails
);

// Update complete order details (order + external order)
router.put("/:id/complete", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateCompleteOrderDetails
);

module.exports = router;