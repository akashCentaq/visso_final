const stageLogService = require("../services/stageLogService");
const { emitStageLogCreated } = require("../utils/socketEmitters");

exports.getStageLogsByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const stageLogs = await stageLogService.getStageLogsByOrder(orderId);
    
    res.status(200).json({
      success: true,
      stageLogs
    });
  } catch (error) {
    console.error("Error fetching stage logs by order:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stage logs",
      error: error.message
    });
  }
};

exports.getStageLogsByStage = async (req, res) => {
  try {
    const { stageId } = req.params;
    const stageLogs = await stageLogService.getStageLogsByStage(stageId);
    
    res.status(200).json({
      success: true,
      stageLogs
    });
  } catch (error) {
    console.error("Error fetching stage logs by stage:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stage logs",
      error: error.message
    });
  }
};

exports.getStageLogsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const stageLogs = await stageLogService.getStageLogsByUser(userId);
    
    res.status(200).json({
      success: true,
      stageLogs
    });
  } catch (error) {
    console.error("Error fetching stage logs by user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stage logs",
      error: error.message
    });
  }
};

exports.getStageLogById = async (req, res) => {
  try {
    const { id } = req.params;
    const stageLog = await stageLogService.getStageLogById(id);
    
    if (!stageLog) {
      return res.status(404).json({
        success: false,
        message: "Stage log not found"
      });
    }
    
    res.status(200).json({
      success: true,
      stageLog
    });
  } catch (error) {
    console.error("Error fetching stage log:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stage log",
      error: error.message
    });
  }
};