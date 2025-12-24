const prisma = require("../prisma");
const { emitNotificationCreated } = require("../utils/socketEmitters");

/**
 * Get all notifications for a user
 */
exports.getByUserId = async (userId, filters = {}) => {
  const where = { userId };
  
  // Add optional filters
  if (filters.isRead !== undefined) {
    where.isRead = filters.isRead;
  }
  
  if (filters.type) {
    where.type = filters.type;
  }
  
  if (filters.priority) {
    where.priority = filters.priority;
  }
  
  const notifications = await prisma.notification.findMany({
    where,
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return notifications;
};

/**
 * Get unread notification count for a user
 */
exports.getUnreadCount = async (userId) => {
  const count = await prisma.notification.count({
    where: {
      userId,
      isRead: false
    }
  });
  
  return count;
};

/**
 * Get a single notification by ID
 */
exports.getById = async (id) => {
  const notification = await prisma.notification.findUnique({
    where: { id }
  });
  
  return notification;
};

/**
 * Create a new notification
 */
exports.create = async (data) => {
  const notification = await prisma.notification.create({
    data
  });
  
  // Emit real-time event
  console.log('🔔 Emitting notification created event for user:', notification.userId);
  emitNotificationCreated(notification);
  
  return notification;
};

/**
 * Create multiple notifications (bulk)
 */
exports.createMany = async (notifications) => {
  const result = await prisma.notification.createMany({
    data: notifications
  });
  
  return result;
};

/**
 * Mark notification as read
 */
exports.markAsRead = async (id) => {
  const notification = await prisma.notification.update({
    where: { id },
    data: {
      isRead: true,
      readAt: new Date()
    }
  });
  
  return notification;
};

/**
 * Mark all notifications as read for a user
 */
exports.markAllAsRead = async (userId) => {
  const result = await prisma.notification.updateMany({
    where: {
      userId,
      isRead: false
    },
    data: {
      isRead: true,
      readAt: new Date()
    }
  });
  
  return result;
};

/**
 * Delete a notification
 */
exports.deleteById = async (id) => {
  const notification = await prisma.notification.delete({
    where: { id }
  });
  
  return notification;
};

/**
 * Delete all notifications for a user
 */
exports.deleteAllByUserId = async (userId) => {
  const result = await prisma.notification.deleteMany({
    where: { userId }
  });
  
  return result;
};

/**
 * Delete old read notifications (cleanup)
 */
exports.deleteOldReadNotifications = async (daysOld = 30) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  const result = await prisma.notification.deleteMany({
    where: {
      isRead: true,
      readAt: {
        lt: cutoffDate
      }
    }
  });
  
  return result;
};

/**
 * Helper: Create notification for order assignment
 */
exports.notifyOrderAssigned = async (orderId, artistId, assignedBy) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      client: { select: { name: true } }
    }
  });
  
  if (!order) return null;
  
  return await this.create({
    userId: artistId,
    type: 'ORDER_ASSIGNED',
    priority: 'MEDIUM',
    title: 'New Order Assigned',
    message: `You have been assigned to order: ${order.title}`,
    orderId: orderId,
    metadata: {
      assignedBy,
      clientName: order.client?.name
    }
  });
};

/**
 * Helper: Create notification for order status change
 */
exports.notifyOrderStatusChange = async (orderId, newStatus, recipientIds) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });
  
  if (!order || !recipientIds.length) return null;
  
  const notifications = recipientIds.map(userId => ({
    userId,
    type: 'ORDER_STATUS_CHANGE',
    priority: 'MEDIUM',
    title: 'Order Status Updated',
    message: `Order "${order.title}" status changed to ${newStatus}`,
    orderId: orderId,
    metadata: {
      newStatus,
      previousStatus: order.status
    }
  }));
  
  return await this.createMany(notifications);
};

/**
 * Helper: Create notification for stage change
 */
exports.notifyStageChange = async (orderId, stageId, recipientIds) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });
  
  const stage = await prisma.stage.findUnique({
    where: { id: stageId }
  });
  
  if (!order || !stage || !recipientIds.length) return null;
  
  const notifications = recipientIds.map(userId => ({
    userId,
    type: 'STAGE_CHANGE',
    priority: 'MEDIUM',
    title: 'Order Stage Updated',
    message: `Order "${order.title}" moved to stage: ${stage.name}`,
    orderId: orderId,
    stageId: stageId,
    metadata: {
      stageName: stage.name
    }
  }));
  
  return await this.createMany(notifications);
};

/**
 * Helper: Create notification for comment added
 */
exports.notifyCommentAdded = async (orderId, commenterId, comment) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      client: true,
      artist: true
    }
  });
  
  const commenter = await prisma.user.findUnique({
    where: { id: commenterId },
    select: { name: true, email: true }
  });
  
  if (!order || !commenter) return null;
  
  // Notify all relevant parties except the commenter
  const recipientIds = [order.clientId, order.artistId]
    .filter(id => id && id !== commenterId);
  
  if (!recipientIds.length) return null;
  
  const notifications = recipientIds.map(userId => ({
    userId,
    type: 'COMMENT_ADDED',
    priority: 'LOW',
    title: 'New Comment on Order',
    message: `${commenter.name} commented on "${order.title}": ${comment.substring(0, 100)}${comment.length > 100 ? '...' : ''}`,
    orderId: orderId,
    metadata: {
      commenterName: commenter.name,
      commentPreview: comment.substring(0, 200)
    }
  }));
  
  return await this.createMany(notifications);
};

/**
 * Helper: Create notification for deadline approaching
 */
exports.notifyDeadlineApproaching = async (orderId, recipientIds, hoursRemaining) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });
  
  if (!order || !recipientIds.length) return null;
  
  const priority = hoursRemaining <= 24 ? 'HIGH' : hoursRemaining <= 48 ? 'MEDIUM' : 'LOW';
  
  const notifications = recipientIds.map(userId => ({
    userId,
    type: 'DEADLINE_APPROACHING',
    priority,
    title: 'Order Deadline Approaching',
    message: `Order "${order.title}" deadline is in ${hoursRemaining} hours`,
    orderId: orderId,
    metadata: {
      hoursRemaining,
      deadline: order.scheduledEndTime
    }
  }));
  
  return await this.createMany(notifications);
};

/**
 * Helper: Create notification for external order received
 */
exports.notifyExternalOrderReceived = async (externalOrderId, recipientIds) => {
  const externalOrder = await prisma.externalOrder.findUnique({
    where: { id: externalOrderId }
  });
  
  if (!externalOrder || !recipientIds.length) return null;
  
  const notifications = recipientIds.map(userId => ({
    userId,
    type: 'EXTERNAL_ORDER_RECEIVED',
    priority: externalOrder.priority === 'URGENT' ? 'URGENT' : 'MEDIUM',
    title: 'New External Order Received',
    message: `External order received: ${externalOrder.title}`,
    externalOrderId: externalOrderId,
    metadata: {
      externalOrderNumber: externalOrder.externalOrderNumber,
      priority: externalOrder.priority
    }
  }));
  
  return await this.createMany(notifications);
};

/**
 * Helper: Create notification for workflow assignment
 */
exports.notifyWorkflowAssigned = async (orderId, workflowId, artistId) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });
  
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId }
  });
  
  if (!order || !workflow) return null;
  
  return await this.create({
    userId: artistId,
    type: 'WORKFLOW_ASSIGNED',
    priority: 'MEDIUM',
    title: 'Workflow Assigned',
    message: `Order "${order.title}" assigned to workflow: ${workflow.name}`,
    orderId: orderId,
    workflowId: workflowId,
    metadata: {
      workflowName: workflow.name
    }
  });
};

/**
 * Helper: Create system alert notification
 */
exports.createSystemAlert = async (recipientIds, title, message, priority = 'MEDIUM') => {
  const notifications = recipientIds.map(userId => ({
    userId,
    type: 'SYSTEM_ALERT',
    priority,
    title,
    message
  }));
  
  return await this.createMany(notifications);
};

/**
 * Helper: Create reminder notification
 */
exports.createReminder = async (userId, title, message, metadata = {}) => {
  return await this.create({
    userId,
    type: 'REMINDER',
    priority: 'LOW',
    title,
    message,
    metadata
  });
};

module.exports = exports;