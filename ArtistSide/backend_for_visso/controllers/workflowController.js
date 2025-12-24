const service = require("../services/workflowService");

exports.getWorkflows = async (req, res) => {
  try {
    let workflows;
    
    // Super admins see all workflows
    if (req.user.role === "SUPER_ADMIN") {
      workflows = await service.getAll();
    } 
    // Admins and other users see workflows in their organization
    else {
      workflows = await service.getByOrganisation(req.user.organisationId);
    }
    
    res.json({
      success: true,
      workflows
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getActiveWorkflows = async (req, res) => {
  try {
    let workflows;
    
    // Super admins need to specify organization
    if (req.user.role === "SUPER_ADMIN" && req.query.organisationId) {
      workflows = await service.getActiveWorkflows(req.query.organisationId);
    } else {
      workflows = await service.getActiveWorkflows(req.user.organisationId);
    }
    
    res.json({
      success: true,
      workflows
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getWorkflow = async (req, res) => {
  try {
    // Workflow already verified by middleware, available in req.workflow
    const workflow = req.workflow || await service.getById(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }
    
    res.json({
      success: true,
      workflow
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getWorkflowsByCreator = async (req, res) => {
  try {
    const creatorId = req.params.creatorId;
    
    // Users can only view their own workflows unless they're admin
    if (req.user.role !== "ADMIN" && 
        req.user.role !== "SUPER_ADMIN" && 
        creatorId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. You can only view your own workflows." 
      });
    }
    
    const workflows = await service.getByCreatorId(creatorId);
    res.json({
      success: true,
      workflows
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.createWorkflow = async (req, res) => {
  try {
    // Automatically set createdById and organisationId from authenticated user
    const workflowData = {
      ...req.body,
      createdById: req.user.id,
      organisationId: req.user.organisationId
    };
    
    // Validate required fields
    if (!workflowData.name) {
      return res.status(400).json({ 
        success: false,
        msg: "Workflow name is required" 
      });
    }
    
    // Set default for isActive if not provided
    if (workflowData.isActive === undefined) {
      workflowData.isActive = true;
    }
    
    const newWorkflow = await service.create(workflowData);
    res.status(201).json({ 
      success: true,
      msg: "Workflow created successfully", 
      workflow: newWorkflow 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateWorkflow = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Workflow already verified by middleware
    const existingWorkflow = req.workflow || await service.getById(id);
    
    if (!existingWorkflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }

    // Prevent changing createdById and organisationId
    delete updateData.createdById;
    delete updateData.organisationId;

    const updatedWorkflow = await service.updateById(id, updateData);
    res.json({ 
      success: true,
      msg: "Workflow updated successfully", 
      workflow: updatedWorkflow 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.deleteWorkflow = async (req, res) => {
  try {
    const { id } = req.params;

    // Workflow already verified by middleware
    const existingWorkflow = req.workflow || await service.getById(id);
    
    if (!existingWorkflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }

    await service.deleteById(id);
    res.json({ 
      success: true,
      msg: "Workflow deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Workflow Stage Management

exports.getWorkflowStages = async (req, res) => {
  try {
    const { id } = req.params;
    
    const workflowStages = await service.getWorkflowStages(id);
    
    res.json({
      success: true,
      stages: workflowStages
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.addStageToWorkflow = async (req, res) => {
  try {
    const { id } = req.params;
    const { stageId, order } = req.body;
    
    if (!stageId) {
      return res.status(400).json({ 
        success: false,
        msg: "Stage ID is required" 
      });
    }
    
    if (order === undefined || order === null) {
      return res.status(400).json({ 
        success: false,
        msg: "Order is required" 
      });
    }
    
    const workflowStage = await service.addStageToWorkflow(id, stageId, order);
    
    res.status(201).json({ 
      success: true,
      msg: "Stage added to workflow successfully", 
      workflowStage 
    });
  } catch (err) {
    // Handle unique constraint violations
    if (err.code === 'P2002') {
      return res.status(400).json({ 
        success: false,
        msg: "This stage is already in the workflow or the order position is taken" 
      });
    }
    
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.removeStageFromWorkflow = async (req, res) => {
  try {
    const { workflowStageId } = req.params;
    
    await service.removeStageFromWorkflow(workflowStageId);
    
    res.json({ 
      success: true,
      msg: "Stage removed from workflow successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateWorkflowStageOrder = async (req, res) => {
  try {
    const { workflowStageId } = req.params;
    const { order } = req.body;
    
    if (order === undefined || order === null) {
      return res.status(400).json({ 
        success: false,
        msg: "Order is required" 
      });
    }
    
    const workflowStage = await service.updateWorkflowStageOrder(workflowStageId, order);
    
    res.json({ 
      success: true,
      msg: "Workflow stage order updated successfully", 
      workflowStage 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.reorderWorkflowStages = async (req, res) => {
  try {
    const { id } = req.params;
    const { stageOrders } = req.body;
    
    if (!stageOrders || !Array.isArray(stageOrders)) {
      return res.status(400).json({ 
        success: false,
        msg: "stageOrders array is required" 
      });
    }
    
    // Validate each item has workflowStageId and order
    for (const item of stageOrders) {
      if (!item.workflowStageId || item.order === undefined) {
        return res.status(400).json({ 
          success: false,
          msg: "Each item must have workflowStageId and order" 
        });
      }
    }
    
    const workflowStages = await service.reorderWorkflowStages(id, stageOrders);
    
    res.json({ 
      success: true,
      msg: "Workflow stages reordered successfully", 
      stages: workflowStages 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};