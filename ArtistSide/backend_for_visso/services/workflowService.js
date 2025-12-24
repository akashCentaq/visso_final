const prisma = require("../prisma");

exports.getAll = () => prisma.workflow.findMany({
  select: {
    id: true,
    name: true,
    description: true,
    organisationId: true,
    createdById: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
    organisation: {
      select: {
        id: true,
        name: true
      }
    },
    createdBy: {
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    },
    _count: {
      select: {
        orders: true,
        workflowStages: true
      }
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
});

exports.getByOrganisation = async (organisationId) => {
  const workflows = await prisma.workflow.findMany({
    where: {
      organisationId: organisationId
    },
    select: {
      id: true,
      name: true,
      description: true,
      organisationId: true,
      createdById: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      _count: {
        select: {
          orders: true,
          workflowStages: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return workflows;
};

exports.getById = async (id) => {
  const workflow = await prisma.workflow.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      name: true,
      description: true,
      organisationId: true,
      createdById: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      workflowStages: {
        include: {
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        },
        orderBy: {
          order: 'asc'
        }
      },
      orders: {
        select: {
          id: true,
          title: true,
          status: true,
          currentStageId: true,
          client: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          artist: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          currentStage: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        }
      },
      _count: {
        select: {
          orders: true,
          workflowStages: true
        }
      }
    }
  });
  
  return workflow;
};

exports.create = async (data) => {
  const newWorkflow = await prisma.workflow.create({
    data: data,
    select: {
      id: true,
      name: true,
      description: true,
      organisationId: true,
      createdById: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  return newWorkflow;
};

exports.updateById = async (id, updateData) => {
  const updatedWorkflow = await prisma.workflow.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      name: true,
      description: true,
      organisationId: true,
      createdById: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      _count: {
        select: {
          orders: true,
          workflowStages: true
        }
      }
    }
  });
  
  return updatedWorkflow;
};

exports.deleteById = async (id) => {
  const deletedWorkflow = await prisma.workflow.delete({
    where: { 
      id: id
    }
  });
  
  return deletedWorkflow;
};

// Workflow Stage Management

exports.addStageToWorkflow = async (workflowId, stageId, order) => {
  const workflowStage = await prisma.workflowStage.create({
    data: {
      workflowId: workflowId,
      stageId: stageId,
      order: order
    },
    include: {
      stage: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true
        }
      }
    }
  });
  
  return workflowStage;
};

exports.removeStageFromWorkflow = async (workflowStageId) => {
  const deletedWorkflowStage = await prisma.workflowStage.delete({
    where: {
      id: workflowStageId
    }
  });
  
  return deletedWorkflowStage;
};

exports.updateWorkflowStageOrder = async (workflowStageId, newOrder) => {
  const updatedWorkflowStage = await prisma.workflowStage.update({
    where: {
      id: workflowStageId
    },
    data: {
      order: newOrder
    },
    include: {
      stage: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true
        }
      }
    }
  });
  
  return updatedWorkflowStage;
};

exports.reorderWorkflowStages = async (workflowId, stageOrders) => {
  // Use a transaction to ensure atomicity
  await prisma.$transaction(async (tx) => {
    // Step 1: Set all stages to temporary negative orders to avoid unique constraint conflicts
    const tempUpdates = stageOrders.map(({ workflowStageId }, index) =>
      tx.workflowStage.update({
        where: { id: workflowStageId },
        data: { order: -(index + 1) } // Use negative numbers temporarily
      })
    );
    await Promise.all(tempUpdates);
    
    // Step 2: Update to final orders
    const finalUpdates = stageOrders.map(({ workflowStageId, order }) =>
      tx.workflowStage.update({
        where: { id: workflowStageId },
        data: { order }
      })
    );
    await Promise.all(finalUpdates);
  });
  
  // Return updated workflow stages sorted by order
  const workflowStages = await prisma.workflowStage.findMany({
    where: { workflowId },
    include: {
      stage: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true
        }
      }
    },
    orderBy: {
      order: 'asc'
    }
  });
  
  return workflowStages;
};

exports.getWorkflowStages = async (workflowId) => {
  const workflowStages = await prisma.workflowStage.findMany({
    where: {
      workflowId: workflowId
    },
    include: {
      stage: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true,
          organisationId: true
        }
      }
    },
    orderBy: {
      order: 'asc'
    }
  });
  
  return workflowStages;
};

// Get workflows created by a specific user
exports.getByCreatorId = async (creatorId) => {
  const workflows = await prisma.workflow.findMany({
    where: {
      createdById: creatorId
    },
    select: {
      id: true,
      name: true,
      description: true,
      organisationId: true,
      createdById: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      _count: {
        select: {
          orders: true,
          workflowStages: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return workflows;
};

// Get active workflows only
exports.getActiveWorkflows = async (organisationId) => {
  const workflows = await prisma.workflow.findMany({
    where: {
      organisationId: organisationId,
      isActive: true
    },
    select: {
      id: true,
      name: true,
      description: true,
      organisationId: true,
      createdById: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      workflowStages: {
        include: {
          stage: {
            select: {
              id: true,
              name: true,
              description: true,
              color: true
            }
          }
        },
        orderBy: {
          order: 'asc'
        }
      },
      _count: {
        select: {
          orders: true
        }
      }
    },
    orderBy: {
      name: 'asc'
    }
  });
  
  return workflows;
};