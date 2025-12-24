const service = require("../services/revisionService");
const { emitRevisionCreated, emitRevisionUpdated } = require("../utils/socketEmitters");

// Get all revision requests
exports.getRevisionRequests = async (req, res) => {
  try {
    // All users can see all revision requests
    const revisionRequests = await service.getAll();
    
    res.json({
      success: true,
      revisionRequests
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get a single revision request by ID
exports.getRevisionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const revisionRequest = await service.getById(id);
    
    if (!revisionRequest) {
      return res.status(404).json({ 
        success: false,
        msg: "Revision request not found" 
      });
    }
    
    res.json({
      success: true,
      revisionRequest
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get revision requests by order ID
exports.getRevisionRequestsByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Verify order exists and user has access
    const order = await service.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }
    
    const revisionRequests = await service.getByOrderId(orderId);
    
    res.json({
      success: true,
      revisionRequests
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get revision requests by external order ID
exports.getRevisionRequestsByExternalOrder = async (req, res) => {
  try {
    const { externalOrderId } = req.params;
    
    // Verify external order exists and user has access
    const externalOrder = await service.getExternalOrderById(externalOrderId);
    
    if (!externalOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "External order not found" 
      });
    }
    
    const revisionRequests = await service.getByExternalOrderId(externalOrderId);
    
    res.json({
      success: true,
      revisionRequests
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get revision requests by service ID
exports.getRevisionRequestsByService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    
    // Verify service exists and user has access
    const serviceData = await service.getServiceById(serviceId);
    
    if (!serviceData) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    const revisionRequests = await service.getByServiceId(serviceId);
    
    res.json({
      success: true,
      revisionRequests
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Create a new revision request
exports.createRevisionRequest = async (req, res) => {
  try {
    const { 
      orderId, 
      externalOrderId, 
      serviceId, 
      revisionNotes, 
      forVersion, 
      nextVersion 
    } = req.body;
    
    // Validate required fields
    if (!revisionNotes) {
      return res.status(400).json({ 
        success: false,
        msg: "Revision notes are required" 
      });
    }
    
    if (!orderId && !externalOrderId) {
      return res.status(400).json({ 
        success: false,
        msg: "Either orderId or externalOrderId is required" 
      });
    }
    
    if (forVersion === undefined || nextVersion === undefined) {
      return res.status(400).json({ 
        success: false,
        msg: "forVersion and nextVersion are required" 
      });
    }
    
    // Verify order/external order exists
    if (orderId) {
      const order = await service.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({ 
          success: false,
          msg: "Order not found" 
        });
      }
    }
    
    if (externalOrderId) {
      const externalOrder = await service.getExternalOrderById(externalOrderId);
      
      if (!externalOrder) {
        return res.status(404).json({ 
          success: false,
          msg: "External order not found" 
        });
      }
    }
    
    // Verify service if provided
    if (serviceId) {
      const serviceData = await service.getServiceById(serviceId);
      
      if (!serviceData) {
        return res.status(404).json({ 
          success: false,
          msg: "Service not found" 
        });
      }
    }
    
    const newRevisionRequest = await service.create({
      orderId: orderId || null,
      externalOrderId: externalOrderId || null,
      serviceId: serviceId || null,
      requestedBy: req.user.id,
      revisionNotes,
      forVersion,
      nextVersion,
      status: 'PENDING'
    });
    
    // Emit real-time event
    emitRevisionCreated(newRevisionRequest);
    
    res.status(201).json({ 
      success: true,
      msg: "Revision request created successfully", 
      revisionRequest: newRevisionRequest 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Update a revision request
exports.updateRevisionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const existingRevisionRequest = await service.getById(id);
    
    if (!existingRevisionRequest) {
      return res.status(404).json({ 
        success: false,
        msg: "Revision request not found" 
      });
    }
    
    // Prepare update data (only allow certain fields to be updated)
    const allowedUpdates = {};
    
    if (updateData.revisionNotes !== undefined) {
      allowedUpdates.revisionNotes = updateData.revisionNotes;
    }
    
    if (updateData.status !== undefined) {
      allowedUpdates.status = updateData.status;
      
      // If status is being set to COMPLETED, set completedAt
      if (updateData.status === 'COMPLETED') {
        allowedUpdates.completedAt = new Date();
      }
    }
    
    if (updateData.nextVersion !== undefined) {
      allowedUpdates.nextVersion = updateData.nextVersion;
    }
    
    const updatedRevisionRequest = await service.updateById(id, allowedUpdates);
    
    // Emit real-time event
    emitRevisionUpdated(updatedRevisionRequest, allowedUpdates);
    
    res.json({ 
      success: true,
      msg: "Revision request updated successfully", 
      revisionRequest: updatedRevisionRequest 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Delete a revision request
exports.deleteRevisionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingRevisionRequest = await service.getById(id);
    
    if (!existingRevisionRequest) {
      return res.status(404).json({ 
        success: false,
        msg: "Revision request not found" 
      });
    }
    
    // Check access permissions
    if (req.user.role !== "SUPER_ADMIN" && req.user.role !== "ADMIN") {
      return res.status(403).json({ 
        success: false,
        msg: "Only admins can delete revision requests" 
      });
    }
    
    await service.deleteById(id);
    
    res.json({ 
      success: true,
      msg: "Revision request deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Create a revision file
exports.createRevisionFile = async (req, res) => {
  try {
    const { revisionRequestId } = req.params;
    const { fileName, fileType, fileSize, storageUrl, storageKey, description } = req.body;
    
    // Validate required fields
    if (!fileName || !storageUrl || !storageKey) {
      return res.status(400).json({ 
        success: false,
        msg: "fileName, storageUrl, and storageKey are required" 
      });
    }
    
    // Verify revision request exists and user has access
    const revisionRequest = await service.getById(revisionRequestId);
    
    if (!revisionRequest) {
      return res.status(404).json({ 
        success: false,
        msg: "Revision request not found" 
      });
    }
    
    const newRevisionFile = await service.createRevisionFile({
      revisionRequestId,
      fileName,
      fileType: fileType || null,
      fileSize: fileSize || null,
      storageUrl,
      storageKey,
      description: description || null,
      uploadedBy: req.user.id
    });
    
    res.status(201).json({ 
      success: true,
      msg: "Revision file created successfully", 
      revisionFile: newRevisionFile 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Delete a revision file
exports.deleteRevisionFile = async (req, res) => {
  try {
    const { id } = req.params;
    
    // You may want to add additional validation here
    // to check if the user has permission to delete this file
    
    await service.deleteRevisionFileById(id);
    
    res.json({ 
      success: true,
      msg: "Revision file deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Create a revision reference link
exports.createRevisionReferenceLink = async (req, res) => {
  try {
    const { revisionRequestId } = req.params;
    const { url, description } = req.body;
    
    // Validate required fields
    if (!url) {
      return res.status(400).json({ 
        success: false,
        msg: "URL is required" 
      });
    }
    
    // Verify revision request exists and user has access
    const revisionRequest = await service.getById(revisionRequestId);
    
    if (!revisionRequest) {
      return res.status(404).json({ 
        success: false,
        msg: "Revision request not found" 
      });
    }
    
    const newRevisionReferenceLink = await service.createRevisionReferenceLink({
      revisionRequestId,
      url,
      description: description || null
    });
    
    res.status(201).json({ 
      success: true,
      msg: "Revision reference link created successfully", 
      revisionReferenceLink: newRevisionReferenceLink 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Delete a revision reference link
exports.deleteRevisionReferenceLink = async (req, res) => {
  try {
    const { id } = req.params;
    
    await service.deleteRevisionReferenceLinkById(id);
    
    res.json({ 
      success: true,
      msg: "Revision reference link deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get unconverted external orders and revisions
exports.getUnconvertedExternalOrdersAndRevisions = async (req, res) => {
  try {
    const data = await service.getUnconvertedExternalOrdersAndRevisions();
    
    res.json({
      success: true,
      externalOrders: data.externalOrders,
      revisionRequests: data.revisionRequests
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Convert revision request to order
exports.convertToOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const additionalData = req.body;

    console.log('Convert to Order called by user:', userId);
    console.log('Additional data:', additionalData);
    console.log('Revision Request ID to convert:', id);
    
    const revisionRequest = await service.getById(id);
    
    if (!revisionRequest) {
      return res.status(404).json({
        success: false,
        msg: 'Revision request not found'
      });
    }
    
    if (revisionRequest.converted) {
      return res.status(400).json({
        success: false,
        msg: 'Revision request already converted'
      });
    }

    if (req.user.role !== "ADMIN" && req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({
        success: false,
        msg: 'Access denied. Only admins can convert revisions to orders.'
      });
    }
    
    const order = await service.convertToOrder(id, userId, additionalData);
    
    res.json({
      success: true,
      msg: 'Revision request converted successfully',
      order
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

// Receive external revision request from webhook
exports.receiveRevision = async (req, res) => {
  try {
    console.log("Received external revision webhook");
    const revisionData = req.body;
    const organisationId = req.body.organization?.id;
    console.log("Request Body:", req.body);
    console.log("organisationId:", organisationId);
    
    if (!organisationId) {
      return res.status(400).json({
        success: false,
        msg: "Organisation ID is required"
      });
    }

    console.log("Revision Data:", revisionData);
    
    const result = await service.receiveExternalRevision(revisionData, organisationId);
    
    res.status(201).json({
      success: true,
      msg: 'External revision request received successfully',
      data: result
    });
  } catch (err) {
    console.error('Error receiving external revision:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};
