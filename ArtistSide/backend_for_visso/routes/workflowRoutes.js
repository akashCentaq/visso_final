const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/workflowController");
const {
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all workflows (authenticated users, organization-scoped)
router.get("/", 
  authMiddleware,
  ctrl.getWorkflows
);

// Get active workflows only
router.get("/active", 
  authMiddleware,
  ctrl.getActiveWorkflows
);

// Get a workflow by ID
router.get("/:id", 
  authMiddleware,
  verifyWorkflowAccess,
  ctrl.getWorkflow
);

// Get workflows by creator ID
router.get("/creator/:creatorId", 
  authMiddleware,
  ctrl.getWorkflowsByCreator
);

// Get stages in a workflow
router.get("/:id/stages", 
  authMiddleware,
  verifyWorkflowAccess,
  ctrl.getWorkflowStages
);

// Create a new workflow (admin only)
router.post("/", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createWorkflow
);

// Update a workflow (admin only)
router.put("/:id", 
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateWorkflow
);

// Delete a workflow (admin only)
router.delete("/:id", 
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  rateLimit(50, 60000),
  ctrl.deleteWorkflow
);

// Add a stage to workflow (admin only)
router.post("/:id/stages", 
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.addStageToWorkflow
);

// Remove a stage from workflow (admin only)
router.delete("/:id/stages/:workflowStageId", 
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  rateLimit(100, 60000),
  ctrl.removeStageFromWorkflow
);

// Update stage order in workflow (admin only)
router.put("/:id/stages/:workflowStageId/order", 
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateWorkflowStageOrder
);

// Reorder all stages in workflow (admin only)
router.put("/:id/stages/reorder", 
  authMiddleware,
  requireAdmin,
  verifyWorkflowAccess,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.reorderWorkflowStages
);

module.exports = router;