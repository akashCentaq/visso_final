const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/workflowStageAssignmentController");
const {
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

router.get("/", 
  authMiddleware,
  ctrl.getAssignments
);

router.get("/:id", 
  authMiddleware,
  ctrl.getAssignment
);

router.get("/order/:orderId", 
  authMiddleware,
  ctrl.getAssignmentsByOrder
);

router.get("/workflow/:workflowId", 
  authMiddleware,
  ctrl.getAssignmentsByWorkflow
);

router.get("/workflow-stage/:workflowStageId", 
  authMiddleware,
  ctrl.getAssignmentsByWorkflowStage
);

router.get("/artist/:artistId", 
  authMiddleware,
  ctrl.getAssignmentsByArtist
);

router.post("/", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createAssignment
);

router.put("/:id", 
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateAssignment
);

router.delete("/:id", 
  authMiddleware,
  requireAdmin,
  rateLimit(50, 60000),
  ctrl.deleteAssignment
);

module.exports = router;