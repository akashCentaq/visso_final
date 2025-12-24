const prisma = require("../prisma");

exports.getAll = () => prisma.stage.findMany({
  select: {
    id: true,
    name: true,
    description: true,
    color: true,
    organisationId: true,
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
        workflowStages: true,
        currentOrders: true
      }
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
});

exports.getByOrganisation = async (organisationId) => {
  const stages = await prisma.stage.findMany({
    where: {
      organisationId: organisationId
    },
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
      organisationId: true,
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
          workflowStages: true,
          currentOrders: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return stages;
};

exports.getById = async (id) => {
  const stage = await prisma.stage.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      workflowStages: {
        include: {
          workflow: {
            select: {
              id: true,
              name: true,
              description: true,
              isActive: true
            }
          }
        },
        orderBy: {
          order: 'asc'
        }
      },
      currentOrders: {
        select: {
          id: true,
          title: true,
          status: true,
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
          }
        }
      },
      _count: {
        select: {
          workflowStages: true,
          currentOrders: true
        }
      }
    }
  });
  
  return stage;
};

exports.create = async (data) => {
  const newStage = await prisma.stage.create({
    data: data,
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  return newStage;
};

exports.updateById = async (id, updateData) => {
  const updatedStage = await prisma.stage.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
      organisationId: true,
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
          workflowStages: true,
          currentOrders: true
        }
      }
    }
  });
  
  return updatedStage;
};

exports.deleteById = async (id) => {
  const deletedStage = await prisma.stage.delete({
    where: { 
      id: id
    }
  });
  
  return deletedStage;
};

// Get stages used in a specific workflow
exports.getByWorkflowId = async (workflowId) => {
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
          organisationId: true,
          createdAt: true,
          updatedAt: true
        }
      }
    },
    orderBy: {
      order: 'asc'
    }
  });
  
  return workflowStages.map(ws => ({
    ...ws.stage,
    order: ws.order,
    workflowStageId: ws.id
  }));
};