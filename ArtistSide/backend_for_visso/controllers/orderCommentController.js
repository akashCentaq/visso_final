const orderCommentService = require("../services/orderCommentService");
const uploadService = require("../services/uploadService");
const { emitCommentAdded } = require("../utils/socketEmitters");

// Get all comments for an order
exports.getOrderComments = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userOrgId = req.user.organisationId;

    // Verify user has access to the order
    const { PrismaClient } = require("../generated/prisma");
    const prisma = new PrismaClient();
    
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        organisationId: true,
        clientId: true,
        artistId: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        msg: "Order not found",
      });
    }

    // Check access: must be the client/artist or admin
    const hasAccess =
      order.clientId === userId ||
      order.artistId === userId ||
      userRole === 'ADMIN' ||
      userRole === 'SUPER_ADMIN';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        msg: "Unauthorized to view comments for this order",
      });
    }

    const comments = await orderCommentService.getOrderComments(orderId);

    res.status(200).json({
      success: true,
      comments,
    });
  } catch (error) {
    console.error("Error in getOrderComments:", error);
    res.status(500).json({
      success: false,
      msg: error.message || "Error fetching order comments",
    });
  }
};

// Get a specific comment by ID
exports.getCommentById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userOrgId = req.user.organisationId;

    const comment = await orderCommentService.getCommentById(id);

    // Check access
    const hasAccess =
      comment.order.clientId === userId ||
      comment.order.artistId === userId ||
      userRole === 'ADMIN' ||
      userRole === 'SUPER_ADMIN';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        msg: "Unauthorized to view this comment",
      });
    }

    res.status(200).json({
      success: true,
      comment,
    });
  } catch (error) {
    console.error("Error in getCommentById:", error);
    res.status(500).json({
      success: false,
      msg: error.message || "Error fetching comment",
    });
  }
};

// Create a new comment
exports.createComment = async (req, res) => {
  try {
    const { orderId, comment, mentions } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userOrgId = req.user.organisationId;

    if (!orderId || !comment) {
      return res.status(400).json({
        success: false,
        msg: "Order ID and comment text are required",
      });
    }

    // Verify user has access to the order
    const { PrismaClient } = require("../generated/prisma");
    const prisma = new PrismaClient();
    
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        organisationId: true,
        clientId: true,
        artistId: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        msg: "Order not found",
      });
    }

    // Check access
    const hasAccess =
      order.clientId === userId ||
      order.artistId === userId ||
      userRole === 'ADMIN' ||
      userRole === 'SUPER_ADMIN';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        msg: "Unauthorized to comment on this order",
      });
    }

    // Process attachments if any
    const attachments = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        // Upload to Digital Ocean Spaces
        const uploadResult = await uploadService.uploadFile(
          file.buffer,
          file.originalname,
          file.mimetype,
          'order-comments'
        );

        attachments.push({
          fileName: file.originalname,
          fileUrl: uploadResult.imageUrl,
          fileSize: BigInt(file.size),
          mimeType: file.mimetype,
        });
      }
    }

    // Parse mentions if it's a string (from form-data)
    let mentionsList = [];
    if (mentions) {
      if (typeof mentions === 'string') {
        try {
          mentionsList = JSON.parse(mentions);
        } catch (e) {
          // If not JSON, treat as comma-separated string
          mentionsList = mentions.split(',').map(m => m.trim()).filter(m => m);
        }
      } else if (Array.isArray(mentions)) {
        mentionsList = mentions;
      }
    }

    const newComment = await orderCommentService.createComment(
      orderId,
      userId,
      comment,
      attachments,
      mentionsList
    );

    // Emit real-time event
    emitCommentAdded(newComment, orderId);

    res.status(201).json({
      success: true,
      msg: "Comment created successfully",
      comment: newComment,
    });
  } catch (error) {
    console.error("Error in createComment:", error);
    res.status(500).json({
      success: false,
      msg: error.message || "Error creating comment",
    });
  }
};

// Update a comment
exports.updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!comment) {
      return res.status(400).json({
        success: false,
        msg: "Comment text is required",
      });
    }

    const updatedComment = await orderCommentService.updateComment(
      id,
      userId,
      comment,
      userRole
    );

    res.status(200).json({
      success: true,
      msg: "Comment updated successfully",
      comment: updatedComment,
    });
  } catch (error) {
    console.error("Error in updateComment:", error);
    
    if (error.message.includes("Unauthorized")) {
      return res.status(403).json({
        success: false,
        msg: error.message,
      });
    }

    if (error.message.includes("not found")) {
      return res.status(404).json({
        success: false,
        msg: error.message,
      });
    }

    res.status(500).json({
      success: false,
      msg: error.message || "Error updating comment",
    });
  }
};

// Delete a comment
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    await orderCommentService.deleteComment(id, userId, userRole);

    res.status(200).json({
      success: true,
      msg: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteComment:", error);
    
    if (error.message.includes("Unauthorized")) {
      return res.status(403).json({
        success: false,
        msg: error.message,
      });
    }

    if (error.message.includes("not found")) {
      return res.status(404).json({
        success: false,
        msg: error.message,
      });
    }

    res.status(500).json({
      success: false,
      msg: error.message || "Error deleting comment",
    });
  }
};

// Add attachment to existing comment
exports.addAttachment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userOrgId = req.user.organisationId;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        msg: "No file uploaded",
      });
    }

    // Verify user has access to the comment
    const comment = await orderCommentService.getCommentById(commentId);

    const hasAccess =
      comment.order.clientId === userId ||
      comment.order.artistId === userId ||
      comment.userId === userId ||
      userRole === 'ADMIN' ||
      userRole === 'SUPER_ADMIN';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        msg: "Unauthorized to add attachment to this comment",
      });
    }

    // Upload to Digital Ocean Spaces
    const uploadResult = await uploadService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      'order-comments'
    );

    const attachmentData = {
      fileName: req.file.originalname,
      fileUrl: uploadResult.imageUrl,
      fileSize: BigInt(req.file.size),
      mimeType: req.file.mimetype,
    };

    const attachment = await orderCommentService.addAttachment(
      commentId,
      attachmentData
    );

    res.status(201).json({
      success: true,
      msg: "Attachment added successfully",
      attachment,
    });
  } catch (error) {
    console.error("Error in addAttachment:", error);
    res.status(500).json({
      success: false,
      msg: error.message || "Error adding attachment",
    });
  }
};

// Delete attachment
exports.deleteAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const result = await orderCommentService.deleteAttachment(id, userId, userRole);

    // Delete file from Digital Ocean Spaces
    try {
      await uploadService.deleteFile(result.fileUrl);
    } catch (error) {
      console.error('Error deleting file from Digital Ocean:', error);
      // Continue even if file deletion fails
    }

    res.status(200).json({
      success: true,
      msg: "Attachment deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteAttachment:", error);
    
    if (error.message.includes("Unauthorized")) {
      return res.status(403).json({
        success: false,
        msg: error.message,
      });
    }

    if (error.message.includes("not found")) {
      return res.status(404).json({
        success: false,
        msg: error.message,
      });
    }

    res.status(500).json({
      success: false,
      msg: error.message || "Error deleting attachment",
    });
  }
};

// Get attachment
exports.getAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userOrgId = req.user.organisationId;

    const attachment = await orderCommentService.getAttachmentById(id);

    // Check access
    const hasAccess =
      attachment.comment.order.clientId === userId ||
      attachment.comment.order.artistId === userId ||
      userRole === 'ADMIN' ||
      userRole === 'SUPER_ADMIN';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        msg: "Unauthorized to view this attachment",
      });
    }

    res.status(200).json({
      success: true,
      attachment,
    });
  } catch (error) {
    console.error("Error in getAttachment:", error);
    res.status(500).json({
      success: false,
      msg: error.message || "Error fetching attachment",
    });
  }
};