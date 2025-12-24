const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/notificationController");
const {
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all notifications for authenticated user (with optional filters)
router.get("/",
  authMiddleware,
  ctrl.getUserNotifications
);

// Get unread notification count
router.get("/unread/count",
  authMiddleware,
  ctrl.getUnreadCount
);

// Get a single notification by ID
router.get("/:id",
  authMiddleware,
  ctrl.getNotification
);

// Mark a notification as read
router.patch("/:id/read",
  authMiddleware,
  rateLimit(200, 60000),
  ctrl.markAsRead
);

// Mark all notifications as read
router.patch("/read-all",
  authMiddleware,
  rateLimit(50, 60000),
  ctrl.markAllAsRead
);

// Delete a notification
router.delete("/:id",
  authMiddleware,
  rateLimit(100, 60000),
  ctrl.deleteNotification
);

// Delete all notifications for authenticated user
router.delete("/",
  authMiddleware,
  rateLimit(10, 60000),
  ctrl.deleteAllNotifications
);

// Create a custom notification (Admin only)
router.post("/",
  authMiddleware,
  requireAdmin,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createNotification
);

// Create a reminder for authenticated user
router.post("/reminder",
  authMiddleware,
  sanitizeInput,
  rateLimit(50, 60000),
  ctrl.createReminder
);

// Cleanup old read notifications (Admin only)
router.delete("/cleanup/old",
  authMiddleware,
  requireAdmin,
  rateLimit(10, 60000),
  ctrl.cleanupOldNotifications
);

module.exports = router;