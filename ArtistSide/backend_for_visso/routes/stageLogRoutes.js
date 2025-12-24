const express = require("express");
const router = express.Router();
const stageLogController = require("../controllers/stageLogController");
const { authenticate } = require("../middleware/authMiddleware");

// Get stage logs for an order
router.get("/order/:orderId", stageLogController.getStageLogsByOrder);

// Get stage logs for a stage
router.get("/stage/:stageId", stageLogController.getStageLogsByStage);

// Get stage logs for a user (artist)
router.get("/user/:userId", stageLogController.getStageLogsByUser);

// Get specific stage log
router.get("/:id", stageLogController.getStageLogById);

module.exports = router;