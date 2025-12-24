const service = require("../services/workflowStageAssignmentService");
const prisma = require("../prisma");

exports.getAssignments = async (req, res) => {
  try {
    let assignments;
    
    if (req.user.role === "SUPER_ADMIN") {
      assignments = await service.getAll();
    } else {
      assignments = await service.getByOrganisation(req.user.organisationId);
    }
    
    res.json({
      success: true,
      assignments
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getAssignment = async (req, res) => {
  try {
    const assignment = await service.getById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ 
        success: false,
        msg: "Assignment not found" 
      });
    }
    
    res.json({
      success: true,
      assignment
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getAssignmentsByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { organisationId: true }
    });
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }
    
    const assignments = await service.getByOrderId(orderId);
    
    res.json({
      success: true,
      assignments
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getAssignmentsByWorkflow = async (req, res) => {
  try {
    const { workflowId } = req.params;
    
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId }
    });
    
    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }
    
    const assignments = await service.getByWorkflowId(workflowId);
    
    res.json({
      success: true,
      assignments
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getAssignmentsByWorkflowStage = async (req, res) => {
  try {
    const { workflowStageId } = req.params;
    
    const workflowStage = await prisma.workflowStage.findUnique({
      where: { id: workflowStageId },
      include: {
        workflow: {
          select: {
            organisationId: true
          }
        }
      }
    });
    
    if (!workflowStage) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow stage not found" 
      });
    }
    
    const assignments = await service.getByWorkflowStageId(workflowStageId);
    
    res.json({
      success: true,
      assignments
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getAssignmentsByArtist = async (req, res) => {
  try {
    const { artistId } = req.params;
    
    if (req.user.role === "SUPER_ADMIN") {
      const assignments = await service.getByArtistId(artistId);
      return res.json({
        success: true,
        assignments
      });
    }
    
    const artist = await prisma.user.findUnique({
      where: { id: artistId },
      select: { organisationId: true, role: true }
    });
    
    if (!artist) {
      return res.status(404).json({ 
        success: false,
        msg: "Artist not found" 
      });
    }
    
    if (req.user.role === "ARTIST" && artistId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. You can only view your own assignments." 
      });
    }
    
    const assignments = await service.getByArtistId(artistId);
    
    res.json({
      success: true,
      assignments
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.createAssignment = async (req, res) => {
  try {
    const { orderId, workflowStageId, artistId } = req.body;
    
    if (!orderId || !workflowStageId || !artistId) {
      return res.status(400).json({ 
        success: false,
        msg: "Order ID, workflow stage ID and artist ID are required" 
      });
    }
    
    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { 
        id: true,
        organisationId: true,
        workflowId: true
      }
    });
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }
    
    // Verify workflow stage exists and belongs to order's workflow
    const workflowStage = await prisma.workflowStage.findUnique({
      where: { id: workflowStageId },
      include: {
        workflow: {
          select: {
            id: true,
            organisationId: true
          }
        }
      }
    });
    
    if (!workflowStage) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow stage not found" 
      });
    }
    
    if (workflowStage.workflowId !== order.workflowId) {
      return res.status(400).json({ 
        success: false,
        msg: "Workflow stage does not belong to order's workflow" 
      });
    }
    
    // Verify artist
    const artist = await prisma.user.findUnique({
      where: { id: artistId },
      select: { 
        id: true,
        role: true, 
        organisationId: true 
      }
    });
    
    if (!artist) {
      return res.status(404).json({ 
        success: false,
        msg: "Artist not found" 
      });
    }
    
    if (artist.role !== "ARTIST") {
      return res.status(400).json({ 
        success: false,
        msg: "User is not an artist" 
      });
    }
    
    const assignmentData = {
      orderId,
      workflowStageId,
      artistId,
      isActive: req.body.isActive !== undefined ? req.body.isActive : true
    };
    
    const newAssignment = await service.create(assignmentData);
    
    res.status(201).json({ 
      success: true,
      msg: "Assignment created successfully", 
      assignment: newAssignment 
    });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({ 
        success: false,
        msg: "This workflow stage is already assigned for this order" 
      });
    }
    
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const existingAssignment = await service.getById(id);
    
    if (!existingAssignment) {
      return res.status(404).json({ 
        success: false,
        msg: "Assignment not found" 
      });
    }
    
    // Prevent changing orderId and workflowStageId
    delete updateData.orderId;
    delete updateData.workflowStageId;
    
    if (updateData.artistId) {
      const artist = await prisma.user.findUnique({
        where: { id: updateData.artistId },
        select: { 
          role: true, 
          organisationId: true 
        }
      });
      
      if (!artist) {
        return res.status(404).json({ 
          success: false,
          msg: "Artist not found" 
        });
      }
      
      if (artist.role !== "ARTIST") {
        return res.status(400).json({ 
          success: false,
          msg: "User is not an artist" 
        });
      }
    }
    
    const updatedAssignment = await service.updateById(id, updateData);
    
    res.json({ 
      success: true,
      msg: "Assignment updated successfully", 
      assignment: updatedAssignment 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingAssignment = await service.getById(id);
    
    if (!existingAssignment) {
      return res.status(404).json({ 
        success: false,
        msg: "Assignment not found" 
      });
    }
    
    await service.deleteById(id);
    
    res.json({ 
      success: true,
      msg: "Assignment deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};