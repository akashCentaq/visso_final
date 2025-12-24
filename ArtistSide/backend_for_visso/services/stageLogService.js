const prisma = require("../prisma");
const stageBreakLogService = require("./stageBreakLogService");

exports.createStageLog = async (data) => {
  const stageLog = await prisma.stageLog.create({
    data: {
      orderId: data.orderId,
      stageId: data.stageId,
      userId: data.userId,
      status: data.status,
      startTime: data.startTime || new Date(),
      notes: data.notes,
    },
    include: {
      order: {
        select: {
          id: true,
          title: true,
        }
      },
      stage: {
        select: {
          id: true,
          name: true,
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
  
  return stageLog;
};

exports.updateStageLog = async (id, data) => {
  // Handle RESUME status - update the active break log and change status to STARTED
  if (data.status === 'RESUME') {
    const activeBreakLog = await stageBreakLogService.getActiveBreakLog(id);
    if (activeBreakLog) {
      await stageBreakLogService.updateStageBreakLog(activeBreakLog.id, {
        resumeTime: new Date(),
      });
    }
    // Change status to STARTED after resuming
    data.status = 'STARTED';
  }
  
  const stageLog = await prisma.stageLog.update({
    where: { id },
    data: {
      status: data.status,
      endTime: data.endTime,
      notes: data.notes,
    },
    include: {
      order: {
        select: {
          id: true,
          title: true,
        }
      },
      stage: {
        select: {
          id: true,
          name: true,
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
  
  // Handle PAUSE status - create a break log
  if (data.status === 'PAUSE') {
    await stageBreakLogService.createStageBreakLog({
      stageLogId: id,
      userId: stageLog.userId,
      pauseTime: new Date(),
    });
  }
  
  return stageLog;
};

exports.getActiveStageLog = async (orderId, stageId) => {
  const stageLog = await prisma.stageLog.findFirst({
    where: {
      orderId,
      stageId,
      endTime: null, // Find the active log (not completed yet)
    },
    orderBy: {
      startTime: 'desc'
    }
  });
  
  return stageLog;
};

exports.getStageLogsByOrder = async (orderId) => {
  const stageLogs = await prisma.stageLog.findMany({
    where: {
      orderId
    },
    include: {
      stage: {
        select: {
          id: true,
          name: true,
          color: true,
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    },
    orderBy: {
      startTime: 'desc'
    }
  });
  
  return stageLogs;
};

exports.getStageLogsByStage = async (stageId) => {
  const stageLogs = await prisma.stageLog.findMany({
    where: {
      stageId
    },
    include: {
      order: {
        select: {
          id: true,
          title: true,
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    },
    orderBy: {
      startTime: 'desc'
    }
  });
  
  return stageLogs;
};

exports.getStageLogsByUser = async (userId) => {
  const stageLogs = await prisma.stageLog.findMany({
    where: {
      userId
    },
    include: {
      order: {
        select: {
          id: true,
          title: true,
        }
      },
      stage: {
        select: {
          id: true,
          name: true,
          color: true,
        }
      }
    },
    orderBy: {
      startTime: 'desc'
    }
  });
  
  return stageLogs;
};

exports.getStageLogById = async (id) => {
  const stageLog = await prisma.stageLog.findUnique({
    where: { id },
    include: {
      order: {
        select: {
          id: true,
          title: true,
        }
      },
      stage: {
        select: {
          id: true,
          name: true,
          color: true,
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      },
      stageBreakLogs: {
        orderBy: {
          pauseTime: 'desc'
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            }
          }
        }
      }
    }
  });
  
  return stageLog;
};