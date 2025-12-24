const prisma = require("../prisma");
const notificationService = require("./notificationService");

exports.getAll = async () => {
  const assignments = await prisma.workflowStageAssignment.findMany({
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true,
              organisationId: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          organisationId: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return assignments;
};

exports.getByOrganisation = async (organisationId) => {
  const assignments = await prisma.workflowStageAssignment.findMany({
    where: {
      order: {
        organisationId: organisationId
      }
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true,
              organisationId: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          organisationId: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return assignments;
};

exports.getById = async (id) => {
  const assignment = await prisma.workflowStageAssignment.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true,
          organisationId: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true,
              description: true,
              organisationId: true,
              isActive: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          organisationId: true
        }
      }
    }
  });
  
  return assignment;
};

exports.getByOrderId = async (orderId) => {
  const assignments = await prisma.workflowStageAssignment.findMany({
    where: {
      orderId: orderId
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    },
    orderBy: {
      workflowStage: {
        order: 'asc'
      }
    }
  });
  
  return assignments;
};

exports.getByWorkflowId = async (workflowId) => {
  const assignments = await prisma.workflowStageAssignment.findMany({
    where: {
      workflowStage: {
        workflowId: workflowId
      }
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    },
    orderBy: {
      workflowStage: {
        order: 'asc'
      }
    }
  });
  
  return assignments;
};

exports.getByWorkflowStageId = async (workflowStageId) => {
  const assignments = await prisma.workflowStageAssignment.findMany({
    where: {
      workflowStageId: workflowStageId
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return assignments;
};

exports.getByArtistId = async (artistId) => {
  const assignments = await prisma.workflowStageAssignment.findMany({
    where: {
      artistId: artistId
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true,
              description: true,
              isActive: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        }
      }
    },
    orderBy: {
      workflowStage: {
        order: 'asc'
      }
    }
  });
  
  return assignments;
};

exports.create = async (data) => {
  const newAssignment = await prisma.workflowStageAssignment.create({
    data: data,
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  // Create notification for the artist
  await notificationService.create({
    userId: newAssignment.artistId,
    type: 'WORKFLOW_ASSIGNED',
    priority: 'MEDIUM',
    title: 'New Stage Assignment',
    message: `You have been assigned to ${newAssignment.workflowStage.stage.name} for order "${newAssignment.order.title}"`,
    orderId: newAssignment.orderId,
    workflowId: newAssignment.workflowStage.workflow.id,
    stageId: newAssignment.workflowStage.stage.id,
    metadata: {
      assignmentId: newAssignment.id,
      workflowStageId: newAssignment.workflowStageId,
      stageName: newAssignment.workflowStage.stage.name,
      orderTitle: newAssignment.order.title
    }
  });
  
  return newAssignment;
};

exports.updateById = async (id, updateData) => {
  const updatedAssignment = await prisma.workflowStageAssignment.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      workflowStage: {
        select: {
          id: true,
          order: true,
          workflow: {
            select: {
              id: true,
              name: true
            }
          },
          stage: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  return updatedAssignment;
};

exports.deleteById = async (id) => {
  const deletedAssignment = await prisma.workflowStageAssignment.delete({
    where: { 
      id: id
    }
  });
  
  return deletedAssignment;
};

exports.getByOrderIdAndWorkflowStageId = async (orderId, workflowStageId) => {
  const assignment = await prisma.workflowStageAssignment.findUnique({
    where: {
      orderId_workflowStageId: {
        orderId: orderId,
        workflowStageId: workflowStageId
      }
    },
    select: {
      id: true,
      orderId: true,
      workflowStageId: true,
      artistId: true,
      isActive: true,
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  return assignment;
};