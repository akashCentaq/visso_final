const express = require("express");
const router = express.Router();

const userRoutes = require("./userRoutes");
const listRoutes = require("./listRoutes");
const orderRoutes = require("./orderRoutes");
const authRoutes = require("./authRoutes");
const stageRoutes = require("./stageRoutes");
const workflowRoutes = require("./workflowRoutes");
const stageLogRoutes = require("./stageLogRoutes")
const stageBreakLogRoutes = require("./stageBreakLogRoutes");
const externalExternalRoutes = require("./externalExternalRoutes");
const workflowStageAssignmentRoutes = require("./workflowStageAssignmentRoutes");
const orderCommentRoutes = require("./orderCommentRoutes");
const serviceRoutes = require("./serviceRoutes");
const notificationRoutes = require("./notificationRoutes");
const coverImageRoutes = require("./coverImageRoutes");
const uploadRoutes = require("./uploadRoutes");
const revisionRoutes = require("./revisionRoutes");

router.use("/upload", uploadRoutes);
router.use("/cover-images", coverImageRoutes);
router.use("/order-comments", orderCommentRoutes);
router.use("/workflow-stage-assignments", workflowStageAssignmentRoutes);
router.use("/users", userRoutes);
router.use("/lists", listRoutes);
router.use("/orders", orderRoutes);
router.use("/auth", authRoutes);
router.use("/stages", stageRoutes);
router.use("/workflows", workflowRoutes);
router.use("/stage-logs", stageLogRoutes);
router.use("/stage-break-logs", stageBreakLogRoutes);
router.use("/externalOrder", externalExternalRoutes);
router.use("/services", serviceRoutes);
router.use("/notifications", notificationRoutes);
router.use("/revisions", revisionRoutes);

module.exports = router;