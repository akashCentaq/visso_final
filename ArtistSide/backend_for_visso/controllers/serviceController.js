const service = require("../services/serviceService");

exports.getServices = async (req, res) => {
  try {
    let services;
    
    // Super admins see all services
    if (req.user.role === "SUPER_ADMIN") {
      services = await service.getAll();
    } 
    // Admins and other users see services in their organization
    else {
      services = await service.getByOrganisation(req.user.organisationId);
    }
    
    res.json({
      success: true,
      services
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getService = async (req, res) => {
  try {
    const { id } = req.params;
    const serviceData = await service.getById(id);
    
    if (!serviceData) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    res.json({
      success: true,
      service: serviceData
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getServiceByUniqueId = async (req, res) => {
  try {
    const { serviceUniqueId } = req.params;
    const serviceData = await service.getByUniqueId(serviceUniqueId);
    
    if (!serviceData) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    res.json({
      success: true,
      service: serviceData
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.createService = async (req, res) => {
  try {
    const { serviceUniqueId, serviceName, workflowId } = req.body;
    
    // Validate required fields
    if (!serviceUniqueId) {
      return res.status(400).json({ 
        success: false,
        msg: "Service unique ID is required" 
      });
    }
    
    if (!serviceName) {
      return res.status(400).json({ 
        success: false,
        msg: "Service name is required" 
      });
    }
    
    if (!workflowId) {
      return res.status(400).json({ 
        success: false,
        msg: "Workflow ID is required" 
      });
    }
    
    // Verify workflow exists and user has access
    const workflow = await service.verifyWorkflowAccess(workflowId, req.user);
    
    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }
    
    const newService = await service.create({
      serviceUniqueId,
      serviceName,
      workflowId
    }, req.user.id);
    
    res.status(201).json({ 
      success: true,
      msg: "Service created successfully", 
      service: newService 
    });
  } catch (err) {
    // Handle unique constraint violations
    if (err.code === 'P2002') {
      const field = err.meta?.target?.[0];
      if (field === 'serviceUniqueId') {
        return res.status(400).json({ 
          success: false,
          msg: "Service with this unique ID already exists" 
        });
      }
    }
    
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const existingService = await service.getById(id);
    
    if (!existingService) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    // If updating workflowId, verify access to new workflow
    if (updateData.workflowId && updateData.workflowId !== existingService.workflowId) {
      const workflow = await service.verifyWorkflowAccess(updateData.workflowId, req.user);
      
      if (!workflow) {
        return res.status(404).json({ 
          success: false,
          msg: "Workflow not found" 
        });
      }
    }
    
    const updatedService = await service.updateById(id, updateData);
    
    res.json({ 
      success: true,
      msg: "Service updated successfully", 
      service: updatedService 
    });
  } catch (err) {
    // Handle unique constraint violations
    if (err.code === 'P2002') {
      const field = err.meta?.target?.[0];
      if (field === 'serviceUniqueId') {
        return res.status(400).json({ 
          success: false,
          msg: "Service with this unique ID already exists" 
        });
      }
    }
    
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingService = await service.getById(id);
    
    if (!existingService) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    // Check if service has associated orders
    if (existingService._count.orders > 0) {
      return res.status(400).json({ 
        success: false,
        msg: `Cannot delete service with ${existingService._count.orders} associated orders` 
      });
    }
    
    // Check if service has associated external orders
    if (existingService._count.externalOrders > 0) {
      return res.status(400).json({ 
        success: false,
        msg: `Cannot delete service with ${existingService._count.externalOrders} associated external orders` 
      });
    }
    
    await service.deleteById(id);
    
    res.json({ 
      success: true,
      msg: "Service deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get orders for a service
exports.getServiceOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, limit, offset } = req.query;
    
    const existingService = await service.getById(id);
    
    if (!existingService) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    const orders = await service.getServiceOrders(id, {
      status,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    });
    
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

// Get external orders for a service
exports.getServiceExternalOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, limit, offset } = req.query;
    
    const existingService = await service.getById(id);
    
    if (!existingService) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    const externalOrders = await service.getServiceExternalOrders(id, {
      status,
      priority,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    });
    
    res.json({
      success: true,
      externalOrders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get service statistics
exports.getServiceStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingService = await service.getById(id);
    
    if (!existingService) {
      return res.status(404).json({ 
        success: false,
        msg: "Service not found" 
      });
    }
    
    const statistics = await service.getServiceStatistics(id);
    
    res.json({
      success: true,
      statistics
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};