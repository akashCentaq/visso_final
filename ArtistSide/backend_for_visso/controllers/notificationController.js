const service = require("../services/notificationService");
const { emitNotificationCreated } = require("../utils/socketEmitters");

/**
 * Get all notifications for authenticated user
 */
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Extract optional filters from query params
    const filters = {};
    
    if (req.query.isRead !== undefined) {
      filters.isRead = req.query.isRead === 'true';
    }
    
    if (req.query.type) {
      filters.type = req.query.type;
    }
    
    if (req.query.priority) {
      filters.priority = req.query.priority;
    }
    
    const notifications = await service.getByUserId(userId, filters);
    
    res.json({
      success: true,
      count: notifications.length,
      notifications
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Get unread notification count
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const count = await service.getUnreadCount(userId);
    
    res.json({
      success: true,
      unreadCount: count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Get a single notification by ID
 */
exports.getNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const notification = await service.getById(id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        msg: 'Notification not found'
      });
    }
    
    // Check if notification belongs to the user
    if (notification.userId !== userId) {
      return res.status(403).json({
        success: false,
        msg: 'Access denied'
      });
    }
    
    res.json({
      success: true,
      notification
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Mark a notification as read
 */
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const notification = await service.getById(id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        msg: 'Notification not found'
      });
    }
    
    // Check if notification belongs to the user
    if (notification.userId !== userId) {
      return res.status(403).json({
        success: false,
        msg: 'Access denied'
      });
    }
    
    const updatedNotification = await service.markAsRead(id);
    
    res.json({
      success: true,
      msg: 'Notification marked as read',
      notification: updatedNotification
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Mark all notifications as read for authenticated user
 */
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const result = await service.markAllAsRead(userId);
    
    res.json({
      success: true,
      msg: 'All notifications marked as read',
      count: result.count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Delete a notification
 */
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const notification = await service.getById(id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        msg: 'Notification not found'
      });
    }
    
    // Check if notification belongs to the user
    if (notification.userId !== userId) {
      return res.status(403).json({
        success: false,
        msg: 'Access denied'
      });
    }
    
    await service.deleteById(id);
    
    res.json({
      success: true,
      msg: 'Notification deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Delete all notifications for authenticated user
 */
exports.deleteAllNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const result = await service.deleteAllByUserId(userId);
    
    res.json({
      success: true,
      msg: 'All notifications deleted successfully',
      count: result.count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Create a custom notification (Admin only)
 */
exports.createNotification = async (req, res) => {
  try {
    const { userId, type, priority, title, message, orderId, externalOrderId, workflowId, stageId, metadata } = req.body;
    
    if (!userId || !title || !message) {
      return res.status(400).json({
        success: false,
        msg: 'userId, title, and message are required'
      });
    }
    
    // Validate type
    const validTypes = [
      'REMINDER', 'ORDER_ASSIGNED', 'ORDER_STATUS_CHANGE', 'STAGE_CHANGE',
      'COMMENT_ADDED', 'DEADLINE_APPROACHING', 'EXTERNAL_ORDER_RECEIVED',
      'WORKFLOW_ASSIGNED', 'SYSTEM_ALERT', 'MENTION'
    ];
    
    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        msg: `Invalid type. Must be one of: ${validTypes.join(', ')}`
      });
    }
    
    // Validate priority
    const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
    
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        msg: `Invalid priority. Must be one of: ${validPriorities.join(', ')}`
      });
    }
    
    const notification = await service.create({
      userId,
      type: type || 'SYSTEM_ALERT',
      priority: priority || 'MEDIUM',
      title,
      message,
      orderId,
      externalOrderId,
      workflowId,
      stageId,
      metadata
    });
    
    // Emit real-time event
    emitNotificationCreated(notification);
    
    res.status(201).json({
      success: true,
      msg: 'Notification created successfully',
      notification
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Create a reminder for authenticated user
 */
exports.createReminder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, message, metadata } = req.body;
    
    if (!title || !message) {
      return res.status(400).json({
        success: false,
        msg: 'title and message are required'
      });
    }
    
    const notification = await service.createReminder(userId, title, message, metadata);
    
    res.status(201).json({
      success: true,
      msg: 'Reminder created successfully',
      notification
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Cleanup old read notifications (Admin only)
 */
exports.cleanupOldNotifications = async (req, res) => {
  try {
    const daysOld = parseInt(req.query.daysOld) || 30;
    
    if (daysOld < 1) {
      return res.status(400).json({
        success: false,
        msg: 'daysOld must be at least 1'
      });
    }
    
    const result = await service.deleteOldReadNotifications(daysOld);
    
    res.json({
      success: true,
      msg: `Cleaned up notifications older than ${daysOld} days`,
      count: result.count
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};