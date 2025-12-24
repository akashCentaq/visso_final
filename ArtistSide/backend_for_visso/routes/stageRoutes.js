const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/stageController");
const {
  authMiddleware,
  requireAdmin,
  verifyStageAccess,
  verifyWorkflowAccess,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all stages (authenticated users, organization-scoped)
router.get("/", 
  authMiddleware,
  ctrl.getStages
);

// Get a stage by ID
router.get("/:id", 
  authMiddleware,
  verifyStageAccess,
  ctrl.getStage
);

// Get stages by workflow ID
router.get("/workflow/:workflowId", 
  authMiddleware,
  verifyWorkflowAccess,
  ctrl.getStagesByWorkflow
);

// Create a new stage (admin only)
router.post("/", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createStage
);

// Update a stage (admin only)
router.put("/:id", 
  authMiddleware,
  requireAdmin,
  verifyStageAccess,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateStage
);

// Delete a stage (admin only)
router.delete("/:id", 
  authMiddleware,
  requireAdmin,
  verifyStageAccess,
  rateLimit(50, 60000),
  ctrl.deleteStage
);

module.exports = router;