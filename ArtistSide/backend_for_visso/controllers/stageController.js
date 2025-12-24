const service = require("../services/stageService");

exports.getStages = async (req, res) => {
  try {
    let stages;
    
    // Super admins see all stages
    if (req.user.role === "SUPER_ADMIN") {
      stages = await service.getAll();
    } 
    // Admins and other users see stages in their organization
    else {
      stages = await service.getByOrganisation(req.user.organisationId);
    }
    
    res.json({
      success: true,
      stages
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getStage = async (req, res) => {
  try {
    // Stage already verified by middleware, available in req.stage
    const stage = req.stage || await service.getById(req.params.id);
    
    if (!stage) {
      return res.status(404).json({ 
        success: false,
        msg: "Stage not found" 
      });
    }
    
    res.json({
      success: true,
      stage
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getStagesByWorkflow = async (req, res) => {
  try {
    const { workflowId } = req.params;
    
    // Workflow access should be verified by middleware
    const stages = await service.getByWorkflowId(workflowId);
    
    res.json({
      success: true,
      stages
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.createStage = async (req, res) => {
  try {
    // Automatically set organisationId from authenticated user
    const stageData = {
      ...req.body,
      organisationId: req.user.organisationId
    };
    
    // Validate required fields
    if (!stageData.name) {
      return res.status(400).json({ 
        success: false,
        msg: "Stage name is required" 
      });
    }
    
    const newStage = await service.create(stageData);
    res.status(201).json({ 
      success: true,
      msg: "Stage created successfully", 
      stage: newStage 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateStage = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Stage already verified by middleware
    const existingStage = req.stage || await service.getById(id);
    
    if (!existingStage) {
      return res.status(404).json({ 
        success: false,
        msg: "Stage not found" 
      });
    }

    // Prevent changing organisationId
    delete updateData.organisationId;

    const updatedStage = await service.updateById(id, updateData);
    res.json({ 
      success: true,
      msg: "Stage updated successfully", 
      stage: updatedStage 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.deleteStage = async (req, res) => {
  try {
    const { id } = req.params;

    // Stage already verified by middleware
    const existingStage = req.stage || await service.getById(id);
    
    if (!existingStage) {
      return res.status(404).json({ 
        success: false,
        msg: "Stage not found" 
      });
    }

    await service.deleteById(id);
    res.json({ 
      success: true,
      msg: "Stage deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};