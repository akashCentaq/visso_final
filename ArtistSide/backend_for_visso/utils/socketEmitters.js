const { emitToUser, emitToOrder, emitToOrganization, emitToAll } = require("../socket/socketServer");

/**
 * Emit real-time event when an order is created
 */
const emitOrderCreated = (order) => {
  try {
    // Notify the client who created the order
    if (order.clientId) {
      emitToUser(order.clientId, "order:created", { order });
    }
    
    // Notify all users in the organization (if applicable)
    if (order.organizationId) {
      emitToOrganization(order.organizationId, "order:created", { order });
    }
    
    // Broadcast to all for dashboard updates
    emitToAll("order:created", { order });
  } catch (error) {
    console.error("Error emitting order created event:", error);
  }
};

/**
 * Emit real-time event when an order is updated
 */
const emitOrderUpdated = (order, changes = {}) => {
  try {
    // Notify order-specific room
    if (order.id) {
      emitToOrder(order.id, "order:updated", { order, changes });
    }
    
    // Notify the client
    if (order.clientId) {
      emitToUser(order.clientId, "order:updated", { order, changes });
    }
    
    // Notify assigned artist (check both artistId and assignedToId)
    const artistId = order.artistId || order.assignedToId;
    if (artistId) {
      emitToUser(artistId, "order:updated", { order, changes });
    }
    
    // Notify organization
    if (order.organizationId || order.organisationId) {
      emitToOrganization(order.organizationId || order.organisationId, "order:updated", { order, changes });
    }
  } catch (error) {
    console.error("Error emitting order updated event:", error);
  }
};

/**
 * Emit real-time event when order status changes
 */
const emitOrderStatusChanged = (order, oldStatus, newStatus) => {
  try {
    const statusChange = { oldStatus, newStatus, order };
    
    emitToOrder(order.id, "order:status-changed", statusChange);
    
    if (order.clientId) {
      emitToUser(order.clientId, "order:status-changed", statusChange);
    }
    
    if (order.assignedToId) {
      emitToUser(order.assignedToId, "order:status-changed", statusChange);
    }
    
    if (order.organizationId) {
      emitToOrganization(order.organizationId, "order:status-changed", statusChange);
    }
  } catch (error) {
    console.error("Error emitting order status changed event:", error);
  }
};

/**
 * Emit real-time event when a revision is created
 */
const emitRevisionCreated = (revision) => {
  try {
    const orderId = revision.orderId || revision.externalOrderId;
    
    if (orderId) {
      emitToOrder(orderId, "revision:created", { revision });
    }
    
    // Notify organization
    if (revision.order?.organizationId) {
      emitToOrganization(revision.order.organizationId, "revision:created", { revision });
    }
    
    emitToAll("revision:created", { revision });
  } catch (error) {
    console.error("Error emitting revision created event:", error);
  }
};

/**
 * Emit real-time event when a revision is updated
 */
const emitRevisionUpdated = (revision, changes = {}) => {
  try {
    const orderId = revision.orderId || revision.externalOrderId;
    
    if (orderId) {
      emitToOrder(orderId, "revision:updated", { revision, changes });
    }
    
    if (revision.order?.organizationId) {
      emitToOrganization(revision.order.organizationId, "revision:updated", { revision, changes });
    }
  } catch (error) {
    console.error("Error emitting revision updated event:", error);
  }
};

/**
 * Emit real-time event when a comment is added
 */
const emitCommentAdded = (comment, order) => {
  try {
    // Emit to order room (all users viewing the order)
    if (order.id) {
      emitToOrder(order.id, "comment:added", { comment });
    }
    
    // Emit to client
    if (order.clientId && order.clientId !== comment.userId) {
      emitToUser(order.clientId, "comment:added", { comment });
    }
    
    // Emit to assigned artist
    if (order.artistId && order.artistId !== comment.userId) {
      emitToUser(order.artistId, "comment:added", { comment });
    }
    
    // Emit to mentioned users
    if (comment.mentions && comment.mentions.length > 0) {
      comment.mentions.forEach(mentionedUserId => {
        if (mentionedUserId !== comment.userId) {
          emitToUser(mentionedUserId, "comment:added", { comment });
        }
      });
    }
    
    // Emit to organization
    if (order.organisationId) {
      emitToOrganization(order.organisationId, "comment:added", { comment });
    }
    
    console.log('💬 Comment added event emitted for order:', order.id);
  } catch (error) {
    console.error("Error emitting comment added event:", error);
  }
};

/**
 * Emit real-time event when a comment is updated
 */
const emitCommentUpdated = (comment, order) => {
  try {
    // Emit to order room
    if (order.id) {
      emitToOrder(order.id, "comment:updated", { comment });
    }
    
    // Emit to organization
    if (order.organisationId) {
      emitToOrganization(order.organisationId, "comment:updated", { comment });
    }
    
    console.log('✏️ Comment updated event emitted for order:', order.id);
  } catch (error) {
    console.error("Error emitting comment updated event:", error);
  }
};

/**
 * Emit real-time event when a comment is deleted
 */
const emitCommentDeleted = (commentId, orderId, order) => {
  try {
    // Emit to order room
    if (orderId) {
      emitToOrder(orderId, "comment:deleted", { commentId });
    }
    
    // Emit to organization
    if (order && order.organisationId) {
      emitToOrganization(order.organisationId, "comment:deleted", { commentId });
    }
    
    console.log('🗑️ Comment deleted event emitted for order:', orderId);
  } catch (error) {
    console.error("Error emitting comment deleted event:", error);
  }
};

/**
 * Emit real-time event when a stage log is created
 */
const emitStageLogCreated = (stageLog) => {
  try {
    if (stageLog.orderId) {
      emitToOrder(stageLog.orderId, "stage-log:created", { stageLog });
    }
    
    if (stageLog.userId) {
      emitToUser(stageLog.userId, "stage-log:created", { stageLog });
    }
  } catch (error) {
    console.error("Error emitting stage log created event:", error);
  }
};

/**
 * Emit real-time event when a notification is created
 */
const emitNotificationCreated = (notification) => {
  try {
    if (notification.userId) {
      emitToUser(notification.userId, "notification:created", { notification });
    }
  } catch (error) {
    console.error("Error emitting notification created event:", error);
  }
};

/**
 * Emit real-time event when a file is uploaded
 */
const emitFileUploaded = (file, orderId) => {
  try {
    if (orderId) {
      emitToOrder(orderId, "file:uploaded", { file });
    }
  } catch (error) {
    console.error("Error emitting file uploaded event:", error);
  }
};

/**
 * Emit real-time event when user is updated
 */
const emitUserUpdated = (user) => {
  try {
    emitToAll("user:updated", { user });
  } catch (error) {
    console.error("Error emitting user updated event:", error);
  }
};

/**
 * Emit real-time event when organization is updated
 */
const emitOrganizationUpdated = (organization) => {
  try {
    emitToAll("organization:updated", { organization });
  } catch (error) {
    console.error("Error emitting organization updated event:", error);
  }
};

/**
 * Emit real-time event when external order is created
 */
const emitExternalOrderCreated = (externalOrder) => {
  try {
    console.log('🚀 Emitting external-order:created event for:', externalOrder.externalOrderNumber);
    
    // Notify all users in the organization
    if (externalOrder.organisationId) {
      console.log('📤 Emitting to organization:', externalOrder.organisationId);
      emitToOrganization(externalOrder.organisationId, "external-order:created", { externalOrder });
    }
    // Also broadcast to all admins
    console.log('📤 Broadcasting to all users');
    emitToAll("external-order:created", { externalOrder });
  } catch (error) {
    console.error("Error emitting external order created event:", error);
  }
};

/**
 * Emit real-time event when external order is updated
 */
const emitExternalOrderUpdated = (externalOrder) => {
  try {
    emitToAll("external-order:updated", { externalOrder });
  } catch (error) {
    console.error("Error emitting external order updated event:", error);
  }
};

module.exports = {
  emitOrderCreated,
  emitOrderUpdated,
  emitOrderStatusChanged,
  emitRevisionCreated,
  emitRevisionUpdated,
  emitCommentAdded,
  emitCommentUpdated,
  emitCommentDeleted,
  emitStageLogCreated,
  emitNotificationCreated,
  emitFileUploaded,
  emitUserUpdated,
  emitOrganizationUpdated,
  emitExternalOrderCreated,
  emitExternalOrderUpdated,
};
