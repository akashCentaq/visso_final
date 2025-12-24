const express = require("express");
const router = express.Router();
const stageBreakLogController = require("../controllers/stageBreakLogController");
const { authMiddleware } = require("../middleware/authMiddleware");

// Get all break logs for a specific stage log
router.get("/stage-log/:stageLogId", authMiddleware, stageBreakLogController.getBreakLogsByStageLog);

// Get total break duration for a specific stage log
router.get("/stage-log/:stageLogId/duration", authMiddleware, stageBreakLogController.getTotalBreakDuration);

// Get active break log for a specific stage log
router.get("/stage-log/:stageLogId/active", authMiddleware, stageBreakLogController.getActiveBreakLog);

// Get break log by ID
router.get("/:id", authMiddleware, stageBreakLogController.getBreakLogById);

module.exports = router;
