const service = require("../services/externalOrderService");
const { emitExternalOrderCreated } = require("../utils/socketEmitters");

exports.receiveOrder = async (req, res) => {
  try {
    console.log("Received external order webhook");
    const orderData = req.body;
    const organisationId = req.body.organization.id;
    console.log("Request Body:", req.body);
    console.log("organisationId:", organisationId);
    
    if (!organisationId) {
      return res.status(400).json({
        success: false,
        msg: "Organisation ID is required"
      });
    }

    console.log("Order Data:", orderData);
    
    const externalOrder = await service.receiveExternalOrder(orderData, organisationId);
    
    console.log("✅ External order saved to DB:", externalOrder.id, externalOrder.externalOrderNumber);
    
    // Emit real-time event for new external order
    console.log("📡 About to emit external-order:created event");
    emitExternalOrderCreated(externalOrder);
    console.log("✅ Event emitted successfully");
    
    res.status(201).json({
      success: true,
      msg: 'External order received successfully',
      externalOrder
    });
  } catch (err) {
    console.error('Error receiving external order:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.getExternalOrders = async (req, res) => {
  try {
    let orders;
    orders = await service.getAll();
    
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.getExternalOrder = async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await service.getById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'External order not found'
      });
    }
    res.json({
      success: true,
      order
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.id;
    
    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        msg: 'Comment is required'
      });
    }
    
    const order = await service.getById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'External order not found'
      });
    }
    
    const newComment = await service.addComment(id, userId, comment.trim());
    
    res.status(201).json({
      success: true,
      msg: 'Comment added successfully',
      comment: newComment
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        msg: 'Status is required'
      });
    }
    
    const validStatuses = ['PENDING_REVIEW', 'REVIEWED', 'APPROVED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        msg: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }
    
    const order = await service.getById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'External order not found'
      });
    }
    
    const updatedOrder = await service.updateStatus(id, status, userId);
    
    res.json({
      success: true,
      msg: 'Status updated successfully',
      order: updatedOrder
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.convertToOrder = async (req, res) => {
  try {
    console.log('Convert to order called with body:', req.body , req.params, req.user);
    const { id } = req.params;
    const userId = req.user.id;
    const organisationId = req.body.organisationId;
    const additionalData = req.body;
    
    const externalOrder = await service.getById(id);
    console.log('External Order to convert:', externalOrder);
    
    if (!externalOrder) {
      return res.status(404).json({
        success: false,
        msg: 'External order not found'
      });
    }
    
    console.log('User role:', req.user.role);

    if (req.user.role !== "ADMIN" && req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({
        success: false,
        msg: 'Access denied'
      });
    }
    
    const order = await service.convertToOrder(id, userId, organisationId, additionalData);
    
    res.json({
      success: true,
      msg: 'External order converted successfully',
      order
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.getOrderVersionMapping = async (req, res) => {
  try {
    const { id } = req.params;
    
    const mapping = await service.getOrderVersionMapping(id);
    
    if (!mapping) {
      return res.status(404).json({
        success: false,
        msg: 'External order not found'
      });
    }
    
    res.json({
      success: true,
      data: mapping
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.markAsUploaded = async (req, res) => {
  try {
    const { externalOrderNumber } = req.body;
    
    if (!externalOrderNumber) {
      return res.status(400).json({
        success: false,
        msg: 'External order number is required'
      });
    }

    const result = await service.markOrdersAsUploaded(externalOrderNumber);
    
    res.json({
      success: true,
      msg: 'Orders marked as UPLOADED successfully',
      data: result
    });
  } catch (err) {
    console.error('Error marking orders as uploaded:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};