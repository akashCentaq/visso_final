const stageBreakLogService = require("../services/stageBreakLogService");

exports.getBreakLogsByStageLog = async (req, res) => {
  try {
    const { stageLogId } = req.params;
    const breakLogs = await stageBreakLogService.getBreakLogsByStageLog(stageLogId);
    res.json(breakLogs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTotalBreakDuration = async (req, res) => {
  try {
    const { stageLogId } = req.params;
    const totalDuration = await stageBreakLogService.getTotalBreakDuration(stageLogId);
    res.json({ stageLogId, totalDuration });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBreakLogById = async (req, res) => {
  try {
    const { id } = req.params;
    const breakLog = await stageBreakLogService.getBreakLogById(id);
    
    if (!breakLog) {
      return res.status(404).json({ error: "Break log not found" });
    }
    
    res.json(breakLog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getActiveBreakLog = async (req, res) => {
  try {
    const { stageLogId } = req.params;
    const activeBreakLog = await stageBreakLogService.getActiveBreakLog(stageLogId);
    
    if (!activeBreakLog) {
      return res.status(404).json({ error: "No active break log found" });
    }
    
    res.json(activeBreakLog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
