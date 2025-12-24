const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();
const notificationService = require("./notificationService");
const { emitCommentAdded, emitCommentUpdated, emitCommentDeleted } = require("../utils/socketEmitters");

class OrderCommentService {
  // Get all comments for a specific order
  async getOrderComments(orderId) {
    try {
      const comments = await prisma.orderComment.findMany({
        where: { orderId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          attachments: {
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return comments;
    } catch (error) {
      throw new Error(`Error fetching order comments: ${error.message}`);
    }
  }

  // Get a specific comment by ID
  async getCommentById(commentId) {
    try {
      const comment = await prisma.orderComment.findUnique({
        where: { id: commentId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          order: {
            select: {
              id: true,
              title: true,
              clientId: true,
              artistId: true,
              organisationId: true,
            },
          },
          attachments: {
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
      });

      if (!comment) {
        throw new Error("Comment not found");
      }

      return comment;
    } catch (error) {
      throw new Error(`Error fetching comment: ${error.message}`);
    }
  }

  // Create a new comment
  async createComment(orderId, userId, commentText, attachments = [], mentions = []) {
    try {
      // Verify order exists and get order details
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          title: true,
          clientId: true,
          artistId: true,
          organisationId: true,
          workflowId: true
        }
      });

      if (!order) {
        throw new Error("Order not found");
      }

      // Get the user creating the comment
      const commentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      });

      const comment = await prisma.orderComment.create({
        data: {
          orderId,
          userId,
          comment: commentText,
          mentions: mentions,
          attachments: {
            create: attachments,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          attachments: true,
        },
      });

      // Collect all user IDs who should receive notifications
      const notificationUserIds = new Set();

      // 1. Add mentioned users
      if (mentions && mentions.length > 0) {
        mentions.forEach(mentionedUserId => {
          if (mentionedUserId !== userId) { // Don't notify the commenter
            notificationUserIds.add(mentionedUserId);
          }
        });
      }

      // 2. Get all artists assigned to workflow stages for this order
      if (order.workflowId) {
        const workflowStageAssignments = await prisma.workflowStageAssignment.findMany({
          where: {
            orderId: orderId,
            isActive: true
          },
          select: {
            artistId: true
          }
        });

        workflowStageAssignments.forEach(assignment => {
          if (assignment.artistId && assignment.artistId !== userId) {
            notificationUserIds.add(assignment.artistId);
          }
        });
      }

      // 3. Add admins if the commenter is not an admin
      if (commentUser.role !== 'ADMIN' && commentUser.role !== 'SUPER_ADMIN') {
        const admins = await prisma.user.findMany({
          where: {
            organisationId: order.organisationId,
            role: 'ADMIN'
          },
          select: {
            id: true
          }
        });

        admins.forEach(admin => {
          if (admin.id !== userId) {
            notificationUserIds.add(admin.id);
          }
        });
      }

      // Create notifications for all collected users
      if (notificationUserIds.size > 0) {
        // Create notifications individually to ensure socket emissions
        for (const recipientId of notificationUserIds) {
          await notificationService.create({
            userId: recipientId,
            type: mentions.includes(recipientId) ? 'MENTION' : 'COMMENT_ADDED',
            priority: mentions.includes(recipientId) ? 'HIGH' : 'MEDIUM',
            title: mentions.includes(recipientId) ? 'You were mentioned in a comment' : 'New comment on order',
            message: `${commentUser.name} ${mentions.includes(recipientId) ? 'mentioned you in' : 'added'} a comment on order "${order.title}"`,
            orderId: order.id,
            metadata: {
              commentId: comment.id,
              commenterName: commentUser.name,
              commenterEmail: commentUser.email,
              commentPreview: commentText.substring(0, 100) + (commentText.length > 100 ? '...' : ''),
              orderTitle: order.title
            }
          });
        }
      }

      // Emit real-time comment added event
      emitCommentAdded(comment, order);
      console.log('💬 Comment created and emitted for order:', order.id);

      return comment;
    } catch (error) {
      throw new Error(`Error creating comment: ${error.message}`);
    }
  }

  // Update a comment
  async updateComment(commentId, userId, commentText, userRole) {
    try {
      const existingComment = await prisma.orderComment.findUnique({
        where: { id: commentId },
      });

      if (!existingComment) {
        throw new Error("Comment not found");
      }

      // Only the comment author can update their comment
      if (existingComment.userId !== userId) {
        throw new Error("Unauthorized to update this comment");
      }

      const updatedComment = await prisma.orderComment.update({
        where: { id: commentId },
        data: {
          comment: commentText,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          attachments: true,
          order: {
            select: {
              id: true,
              title: true,
              organisationId: true,
            }
          }
        },
      });

      // Emit real-time comment updated event
      emitCommentUpdated(updatedComment, updatedComment.order);
      console.log('✏️ Comment updated and emitted:', commentId);

      return updatedComment;
    } catch (error) {
      throw new Error(`Error updating comment: ${error.message}`);
    }
  }

  // Delete a comment
  async deleteComment(commentId, userId, userRole) {
    try {
      const existingComment = await prisma.orderComment.findUnique({
        where: { id: commentId },
        include: {
          order: {
            select: {
              organisationId: true,
            },
          },
        },
      });

      if (!existingComment) {
        throw new Error("Comment not found");
      }

      // Comment author or admin can delete
      const isAuthor = existingComment.userId === userId;
      const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

      if (!isAuthor && !isAdmin) {
        throw new Error("Unauthorized to delete this comment");
      }

      // Store order details before deletion
      const orderId = existingComment.orderId;
      const order = existingComment.order;

      await prisma.orderComment.delete({
        where: { id: commentId },
      });

      // Emit real-time comment deleted event
      emitCommentDeleted(commentId, orderId, order);
      console.log('🗑️ Comment deleted and emitted:', commentId);

      return { message: "Comment deleted successfully" };
    } catch (error) {
      throw new Error(`Error deleting comment: ${error.message}`);
    }
  }

  // Get comments count for an order
  async getCommentsCount(orderId) {
    try {
      const count = await prisma.orderComment.count({
        where: { orderId },
      });

      return count;
    } catch (error) {
      throw new Error(`Error counting comments: ${error.message}`);
    }
  }

  // Add attachment to existing comment
  async addAttachment(commentId, attachmentData) {
    try {
      const attachment = await prisma.orderCommentAttachment.create({
        data: {
          commentId,
          ...attachmentData,
        },
      });

      return attachment;
    } catch (error) {
      throw new Error(`Error adding attachment: ${error.message}`);
    }
  }

  // Delete attachment
  async deleteAttachment(attachmentId, userId, userRole) {
    try {
      const attachment = await prisma.orderCommentAttachment.findUnique({
        where: { id: attachmentId },
        include: {
          comment: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!attachment) {
        throw new Error("Attachment not found");
      }

      // Only comment author or admin can delete attachment
      const isAuthor = attachment.comment.userId === userId;
      const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

      if (!isAuthor && !isAdmin) {
        throw new Error("Unauthorized to delete this attachment");
      }

      await prisma.orderCommentAttachment.delete({
        where: { id: attachmentId },
      });

      return { message: "Attachment deleted successfully", fileUrl: attachment.fileUrl };
    } catch (error) {
      throw new Error(`Error deleting attachment: ${error.message}`);
    }
  }

  // Get attachment by ID
  async getAttachmentById(attachmentId) {
    try {
      const attachment = await prisma.orderCommentAttachment.findUnique({
        where: { id: attachmentId },
        include: {
          comment: {
            include: {
              order: {
                select: {
                  id: true,
                  organisationId: true,
                  clientId: true,
                  artistId: true,
                },
              },
            },
          },
        },
      });

      if (!attachment) {
        throw new Error("Attachment not found");
      }

      return attachment;
    } catch (error) {
      throw new Error(`Error fetching attachment: ${error.message}`);
    }
  }
}

module.exports = new OrderCommentService();