const prisma = require("../prisma");

exports.createStageBreakLog = async (data) => {
  const breakLog = await prisma.stageBreakLog.create({
    data: {
      stageLogId: data.stageLogId,
      userId: data.userId,
      pauseTime: data.pauseTime || new Date(),
    },
    include: {
      stageLog: {
        select: {
          id: true,
          orderId: true,
          stageId: true,
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    }
  });
  
  return breakLog;
};

exports.updateStageBreakLog = async (id, data) => {
  const resumeTime = data.resumeTime || new Date();
  
  // Get the break log to calculate duration
  const existingBreakLog = await prisma.stageBreakLog.findUnique({
    where: { id }
  });
  
  if (!existingBreakLog) {
    throw new Error('Break log not found');
  }
  
  // Calculate duration in seconds
  const duration = Math.floor((resumeTime - existingBreakLog.pauseTime) / 1000);
  
  const breakLog = await prisma.stageBreakLog.update({
    where: { id },
    data: {
      resumeTime,
      duration,
    },
    include: {
      stageLog: {
        select: {
          id: true,
          orderId: true,
          stageId: true,
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    }
  });
  
  return breakLog;
};

exports.getActiveBreakLog = async (stageLogId) => {
  const breakLog = await prisma.stageBreakLog.findFirst({
    where: {
      stageLogId,
      resumeTime: null, // Find the active break (not resumed yet)
    },
    orderBy: {
      pauseTime: 'desc'
    }
  });
  
  return breakLog;
};

exports.getBreakLogsByStageLog = async (stageLogId) => {
  const breakLogs = await prisma.stageBreakLog.findMany({
    where: {
      stageLogId
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    },
    orderBy: {
      pauseTime: 'desc'
    }
  });
  
  return breakLogs;
};

exports.getTotalBreakDuration = async (stageLogId) => {
  const breakLogs = await prisma.stageBreakLog.findMany({
    where: {
      stageLogId,
      resumeTime: {
        not: null // Only count completed breaks
      }
    },
    select: {
      duration: true
    }
  });
  
  const totalDuration = breakLogs.reduce((sum, log) => sum + (log.duration || 0), 0);
  
  return totalDuration;
};

exports.getBreakLogById = async (id) => {
  const breakLog = await prisma.stageBreakLog.findUnique({
    where: { id },
    include: {
      stageLog: {
        select: {
          id: true,
          orderId: true,
          stageId: true,
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    }
  });
  
  return breakLog;
};
