const prisma = require("../prisma");
const axios = require("axios");

exports.getAll = () => prisma.service.findMany({
  select: {
    id: true,
    serviceUniqueId: true,
    serviceName: true,
    workflowId: true,
    createdAt: true,
    updatedAt: true,
    workflow: {
      select: {
        id: true,
        name: true,
        description: true,
        organisationId: true,
        isActive: true,
        organisation: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            workflowStages: true
          }
        }
      }
    },
    _count: {
      select: {
        orders: true,
        externalOrders: true
      }
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
});

exports.getByOrganisation = async (organisationId) => {
  const services = await prisma.service.findMany({
    where: {
      workflow: {
        organisationId: organisationId
      }
    },
    select: {
      id: true,
      serviceUniqueId: true,
      serviceName: true,
      workflowId: true,
      createdAt: true,
      updatedAt: true,
      workflow: {
        select: {
          id: true,
          name: true,
          description: true,
          organisationId: true,
          isActive: true,
          organisation: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              workflowStages: true
            }
          }
        }
      },
      _count: {
        select: {
          orders: true,
          externalOrders: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return services;
};

exports.getById = async (id) => {
  const service = await prisma.service.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      serviceUniqueId: true,
      serviceName: true,
      workflowId: true,
      createdAt: true,
      updatedAt: true,
      workflow: {
        select: {
          id: true,
          name: true,
          description: true,
          organisationId: true,
          isActive: true,
          organisation: {
            select: {
              id: true,
              name: true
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
          _count: {
            select: {
              orders: true,
              workflowStages: true
            }
          }
        }
      },
      _count: {
        select: {
          orders: true,
          externalOrders: true
        }
      }
    }
  });
  
  return service;
};

exports.getByUniqueId = async (serviceUniqueId) => {
  const service = await prisma.service.findUnique({
    where: { 
      serviceUniqueId: serviceUniqueId
    },
    select: {
      id: true,
      serviceUniqueId: true,
      serviceName: true,
      workflowId: true,
      createdAt: true,
      updatedAt: true,
      workflow: {
        select: {
          id: true,
          name: true,
          description: true,
          organisationId: true,
          isActive: true,
          organisation: {
            select: {
              id: true,
              name: true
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
          _count: {
            select: {
              orders: true,
              workflowStages: true
            }
          }
        }
      },
      _count: {
        select: {
          orders: true,
          externalOrders: true
        }
      }
    }
  });
  
  return service;
};

exports.create = async (data, createdBy) => {
  const newService = await prisma.service.create({
    data: data,
    select: {
      id: true,
      serviceUniqueId: true,
      serviceName: true,
      workflowId: true,
      createdAt: true,
      updatedAt: true,
      workflow: {
        select: {
          id: true,
          name: true,
          description: true,
          organisationId: true,
          isActive: true,
          organisation: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }
    }
  });
  
  try {
    const externalApiUrl = process.env.EXTERNAL_SERVICE_URL || 'http://192.168.18.92:5050/services/external';
    const externalApiKey = process.env.EXTERNAL_SERVICE_API_KEY || 'your-secure-random-api-key-here';
    
    await axios.post(externalApiUrl, {
      service_name: newService.serviceName,
      service_unique_id: newService.serviceUniqueId,
      created_by: 1
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': externalApiKey
      }
    });
  } catch (externalError) {
    console.error('Failed to notify external service:', externalError.message);
  }
  
  return newService;
};

exports.updateById = async (id, updateData) => {
  const service = await prisma.service.findUnique({
    where: { id: id },
    select: { serviceUniqueId: true }
  });

  const updatedService = await prisma.service.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      serviceUniqueId: true,
      serviceName: true,
      workflowId: true,
      createdAt: true,
      updatedAt: true,
      workflow: {
        select: {
          id: true,
          name: true,
          description: true,
          organisationId: true,
          isActive: true,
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
        }
      },
      _count: {
        select: {
          orders: true,
          externalOrders: true
        }
      }
    }
  });
  
  try {
    const externalApiUrl = process.env.EXTERNAL_SERVICE_URL || 'http://192.168.18.92:5050/services/external';
    const externalApiKey = process.env.EXTERNAL_SERVICE_API_KEY || 'your-secure-random-api-key-here';
    
    const externalUpdateData = {};
    if (updateData.serviceName) {
      externalUpdateData.service_name = updateData.serviceName;
    }
    if (updateData.serviceUniqueId) {
      externalUpdateData.service_unique_id = updateData.serviceUniqueId;
    }
    
    const uniqueIdToUse = service.serviceUniqueId;
    
    await axios.put(`${externalApiUrl}/${uniqueIdToUse}`, externalUpdateData, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': externalApiKey
      }
    });
  } catch (externalError) {
    console.error('Failed to notify external service of update:', externalError.message);
  }
  
  return updatedService;
};

exports.deleteById = async (id) => {
  const service = await prisma.service.findUnique({
    where: { id: id },
    select: { serviceUniqueId: true }
  });

  const deletedService = await prisma.service.delete({
    where: { 
      id: id
    }
  });
  
  try {
    const externalApiUrl = process.env.EXTERNAL_SERVICE_URL || 'http://192.168.18.92:5050/services/external';
    const externalApiKey = process.env.EXTERNAL_SERVICE_API_KEY || 'your-secure-random-api-key-here';
    
    await axios.delete(`${externalApiUrl}/${service.serviceUniqueId}`, {
      headers: {
        'X-API-Key': externalApiKey
      }
    });
  } catch (externalError) {
    console.error('Failed to notify external service of deletion:', externalError.message);
  }
  
  return deletedService;
};

exports.verifyWorkflowAccess = async (workflowId, user) => {
  const workflow = await prisma.workflow.findUnique({
    where: { id: workflowId },
    select: {
      id: true,
      organisationId: true
    }
  });
  
  return workflow;
};

exports.getServiceOrders = async (serviceId, options = {}) => {
  const { status, limit, offset } = options;
  
  const where = {
    serviceId: serviceId
  };
  
  if (status) {
    where.status = status;
  }
  
  const orders = await prisma.order.findMany({
    where,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      serviceId: true,
      clientId: true,
      artistId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      createdAt: true,
      updatedAt: true,
      client: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      artist: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      workflow: {
        select: {
          id: true,
          name: true
        }
      },
      currentStage: {
        select: {
          id: true,
          name: true,
          color: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: limit,
    skip: offset
  });
  
  return orders;
};

exports.getServiceExternalOrders = async (serviceId, options = {}) => {
  const { status, priority, limit, offset } = options;
  
  const where = {
    serviceId: serviceId
  };
  
  if (status) {
    where.status = status;
  }
  
  if (priority) {
    where.priority = priority;
  }
  
  const externalOrders = await prisma.externalOrder.findMany({
    where,
    select: {
      id: true,
      externalOrderId: true,
      externalOrderNumber: true,
      title: true,
      description: true,
      originalStatus: true,
      priority: true,
      status: true,
      currentVersion: true,
      revisionCount: true,
      deadline: true,
      completedAt: true,
      externalCreatedAt: true,
      externalUpdatedAt: true,
      receivedAt: true,
      reviewedAt: true,
      convertedAt: true,
      organisationId: true,
      serviceId: true,
      clientFullName: true,
      clientEmail: true,
      artistFullName: true,
      artistEmail: true,
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      convertedOrder: {
        select: {
          id: true,
          title: true,
          status: true
        }
      },
      _count: {
        select: {
          files: true,
          comments: true,
          referenceLinks: true
        }
      }
    },
    orderBy: {
      receivedAt: 'desc'
    },
    take: limit,
    skip: offset
  });
  
  return externalOrders;
};

exports.getServiceStatistics = async (serviceId) => {
  const [
    totalOrders,
    ordersByStatus,
    totalExternalOrders,
    externalOrdersByStatus,
    externalOrdersByPriority
  ] = await Promise.all([
    prisma.order.count({
      where: { serviceId }
    }),
    
    prisma.order.groupBy({
      by: ['status'],
      where: { serviceId },
      _count: {
        status: true
      }
    }),
    
    prisma.externalOrder.count({
      where: { serviceId }
    }),
    
    prisma.externalOrder.groupBy({
      by: ['status'],
      where: { serviceId },
      _count: {
        status: true
      }
    }),
    
    prisma.externalOrder.groupBy({
      by: ['priority'],
      where: { serviceId },
      _count: {
        priority: true
      }
    })
  ]);
  
  const statistics = {
    orders: {
      total: totalOrders,
      byStatus: ordersByStatus.reduce((acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      }, {})
    },
    externalOrders: {
      total: totalExternalOrders,
      byStatus: externalOrdersByStatus.reduce((acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      }, {}),
      byPriority: externalOrdersByPriority.reduce((acc, item) => {
        acc[item.priority] = item._count.priority;
        return acc;
      }, {})
    }
  };
  
  return statistics;
};