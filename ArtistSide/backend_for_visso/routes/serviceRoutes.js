const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/serviceController");
const {
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all services (authenticated users, organization-scoped)
router.get("/", 
  authMiddleware,
  ctrl.getServices
);

// Get a service by ID
router.get("/:id", 
  authMiddleware,
  ctrl.getService
);

// Get a service by unique ID
router.get("/unique/:serviceUniqueId", 
  authMiddleware,
  ctrl.getServiceByUniqueId
);

// Get orders for a service
router.get("/:id/orders", 
  authMiddleware,
  ctrl.getServiceOrders
);

// Get external orders for a service
router.get("/:id/external-orders", 
  authMiddleware,
  ctrl.getServiceExternalOrders
);

// Get service statistics
router.get("/:id/statistics", 
  authMiddleware,
  ctrl.getServiceStatistics
);

// Create a new service (admin only)
router.post("/", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createService
);

// Update a service (admin only)
router.put("/:id", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateService
);

// Delete a service (admin only)
router.delete("/:id", 
  authMiddleware,
  requireAdmin,
  rateLimit(50, 60000),
  ctrl.deleteService
);

module.exports = router;