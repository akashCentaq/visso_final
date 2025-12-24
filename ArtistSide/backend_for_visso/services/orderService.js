const prisma = require("../prisma");
const stageLogService = require("./stageLogService");
const { emitStageLogCreated } = require("../utils/socketEmitters");
const { emitToUser, emitToOrganization } = require("../socket/socketServer");
const notificationService = require("./notificationService");
const { emitNotificationCreated } = require("../utils/socketEmitters");

exports.getAll = () => prisma.order.findMany({
  select: {
    id: true,
    title: true,
    description: true,
    status: true,
    isVerified: true,
    stageStatus: true,
    clientId: true,
    artistId: true,
    listId: true,
    organisationId: true,
    workflowId: true,
    currentStageId: true,
    tag: true,
    startTime: true,
    endTime: true,
    scheduledStartTime: true,
    scheduledEndTime: true,
    scheduled: true,
    inList: true,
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
    list: {
      select: {
        id: true,
        name: true
      }
    },
    organisation: {
      select: {
        id: true,
        name: true
      }
    },
    coverImage: {
      select: {
        id: true,
        imageUrl: true,
        imageName: true,
        fileSize: true,
        mimeType: true,
        createdAt: true
      }
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
});

exports.getByOrganisation = async (organisationId) => {
  const orders = await prisma.order.findMany({
    where: {
      organisationId: organisationId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      list: {
        select: {
          id: true,
          name: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return orders;
};

exports.getById = async (id) => {
  const order = await prisma.order.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      list: {
        select: {
          id: true,
          name: true,
          userId: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      coverImage: {
        select: {
          id: true,
          imageUrl: true,
          imageName: true,
          fileSize: true,
          mimeType: true,
          createdAt: true
        }
      },
      revisionRequests: {
        select: {
          id: true,
          revisionNotes: true,
          forVersion: true,
          nextVersion: true,
          status: true,
          converted: true,
          convertedOrderId: true,
          createdAt: true,
          completedAt: true,
          requester: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          _count: {
            select: {
              revisionFiles: true,
              revisionReferenceLinks: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      },
      convertedFromRevision: {
        select: {
          id: true,
          revisionNotes: true,
          forVersion: true,
          nextVersion: true,
          orderId: true,
          externalOrderId: true,
          createdAt: true,
          requester: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }
    }
  });
  
  return order;
};

exports.create = async (data) => {
  const newOrder = await prisma.order.create({
    data: data,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  return newOrder;
};

exports.updateById = async (id, updateData) => {
  const stageLogService = require("./stageLogService");
  
  // Get the current order to check if stageStatus is changing
  const currentOrder = await prisma.order.findUnique({
    where: { id }
  });
  
  let updatedOrder = await prisma.order.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  // Handle stage log when stageStatus changes
  if (updateData.stageStatus && currentOrder && updatedOrder.currentStageId && updatedOrder.artistId) {
    // If stageStatus changed to STARTED, create a new stage log
    if (updateData.stageStatus === 'STARTED' && currentOrder.stageStatus !== 'STARTED') {
      const stageLog = await stageLogService.createStageLog({
        orderId: id,
        stageId: updatedOrder.currentStageId,
        userId: updatedOrder.artistId,
        status: 'STARTED',
        startTime: new Date(),
      });
      
      // Emit real-time event for stage log creation
      emitStageLogCreated(stageLog);
      
      // Emit to admin/client to update their UI
      if (updatedOrder.clientId) {
        emitToUser(updatedOrder.clientId, 'stage-log:created', { stageLog });
      }
    }
    
    // If stageStatus changed to PAUSE, update the active stage log
    if (updateData.stageStatus === 'PAUSE' && currentOrder.stageStatus !== 'PAUSE') {
      const activeLog = await stageLogService.getActiveStageLog(id, updatedOrder.currentStageId);
      if (activeLog) {
        await stageLogService.updateStageLog(activeLog.id, {
          status: 'PAUSE',
        });
      }
      
      // Emit order updated event (no notification needed for pause)
      emitToUser(updatedOrder.clientId, 'order:updated', { order: updatedOrder });
      if (updatedOrder.artistId) {
        emitToUser(updatedOrder.artistId, 'order:updated', { order: updatedOrder });
      }
      emitToOrganization(updatedOrder.organisationId, 'order:updated', { order: updatedOrder });
      
      return updatedOrder; // Early return to prevent further processing
    }
    
    // If stageStatus changed to RESUME, update the active stage log and change order status to STARTED
    if (updateData.stageStatus === 'RESUME' && currentOrder.stageStatus !== 'RESUME') {
      const activeLog = await stageLogService.getActiveStageLog(id, updatedOrder.currentStageId);
      if (activeLog) {
        await stageLogService.updateStageLog(activeLog.id, {
          status: 'RESUME',
        });
      }
      
      // Update the order's stageStatus to STARTED after resuming
      updatedOrder = await prisma.order.update({
        where: { id },
        data: { stageStatus: 'STARTED' },
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          isVerified: true,
          stageStatus: true,
          clientId: true,
          artistId: true,
          listId: true,
          organisationId: true,
          workflowId: true,
          currentStageId: true,
          tag: true,
          startTime: true,
          endTime: true,
          scheduledStartTime: true,
          scheduledEndTime: true,
          scheduled: true,
          inList: true,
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
          organisation: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      
      // Emit order updated event (no notification needed for resume)
      emitToUser(updatedOrder.clientId, 'order:updated', { order: updatedOrder });
      if (updatedOrder.artistId) {
        emitToUser(updatedOrder.artistId, 'order:updated', { order: updatedOrder });
      }
      emitToOrganization(updatedOrder.organisationId, 'order:updated', { order: updatedOrder });
      
      return updatedOrder; // Early return to prevent further processing
    }
    
    // If stageStatus changed to COMPLETED, update the active stage log with endTime
    if (updateData.stageStatus === 'COMPLETED' && currentOrder.stageStatus !== 'COMPLETED') {
      const activeLog = await stageLogService.getActiveStageLog(id, updatedOrder.currentStageId);
      if (activeLog) {
        const completedLog = await stageLogService.updateStageLog(activeLog.id, {
          status: 'COMPLETED',
          endTime: new Date(),
        });
        
        // Emit stage log update event
        emitStageLogCreated(completedLog);
      }
      
      // Move to next stage if workflow exists
      if (updatedOrder.workflowId) {
        // Get current workflow with stages
        const workflow = await prisma.workflow.findUnique({
          where: { id: updatedOrder.workflowId },
          include: {
            workflowStages: {
              orderBy: { order: 'asc' }
            }
          }
        });
        
        if (workflow) {
          // Find current stage index
          const currentStageIndex = workflow.workflowStages.findIndex(
            ws => ws.stageId === updatedOrder.currentStageId
          );
          
          // Check if there's a next stage
          if (currentStageIndex !== -1 && currentStageIndex < workflow.workflowStages.length - 1) {
            const nextWorkflowStage = workflow.workflowStages[currentStageIndex + 1];
            
            // Get order-specific assignment for the next stage
            const nextStageAssignment = await prisma.workflowStageAssignment.findUnique({
              where: {
                orderId_workflowStageId: {
                  orderId: id,
                  workflowStageId: nextWorkflowStage.id
                }
              }
            });
            
            // Update order to next stage and assign artist
            const finalUpdatedOrder = await prisma.order.update({
              where: { id },
              data: {
                currentStageId: nextWorkflowStage.stageId,
                artistId: nextStageAssignment?.artistId || null,
                stageStatus: 'NOT_YET_STARTED'
              },
              select: {
                id: true,
                title: true,
                description: true,
                status: true,
                isVerified: true,
                stageStatus: true,
                clientId: true,
                artistId: true,
                listId: true,
                organisationId: true,
                workflowId: true,
                currentStageId: true,
                tag: true,
                startTime: true,
                endTime: true,
                scheduledStartTime: true,
                scheduledEndTime: true,
                scheduled: true,
                inList: true,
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
                organisation: {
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
              }
            });
            
            // Create notification for the next stage artist
            if (finalUpdatedOrder.artistId) {
              const notification = await notificationService.create({
                userId: finalUpdatedOrder.artistId,
                type: 'STAGE_CHANGE',
                priority: 'HIGH',
                title: 'Your Turn - New Stage Assignment',
                message: `Order "${finalUpdatedOrder.title}" has moved to ${finalUpdatedOrder.currentStage.name} stage. It's now your turn to work on it.`,
                orderId: finalUpdatedOrder.id,
                stageId: finalUpdatedOrder.currentStageId,
                workflowId: finalUpdatedOrder.workflowId,
                metadata: {
                  stageName: finalUpdatedOrder.currentStage.name,
                  orderTitle: finalUpdatedOrder.title,
                  previousStageCompleted: true
                }
              });
              
              // Emit notification to artist in real-time
              emitNotificationCreated(notification);
            }
            
            // Emit order updated event to all relevant parties
            emitToUser(finalUpdatedOrder.clientId, 'order:updated', { order: finalUpdatedOrder });
            if (finalUpdatedOrder.artistId) {
              emitToUser(finalUpdatedOrder.artistId, 'order:updated', { order: finalUpdatedOrder });
            }
            emitToOrganization(finalUpdatedOrder.organisationId, 'order:updated', { order: finalUpdatedOrder });
            
            return finalUpdatedOrder;
          }
          // CASE 2: NO NEXT STAGE → mark ORDER COMPLETED
          if (currentStageIndex === workflow.workflowStages.length - 1) {
            const finalOrder = await prisma.order.update({
              where: { id },
              data: {
                status: 'COMPLETED',     // <--- IMPORTANT
                endTime: new Date()      // optional
              },
              select: {
                id: true,
                title: true,
                status: true,
                endTime: true,
                clientId: true,
                artistId: true,
                organisationId: true,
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
            });

            // Create notifications for all ADMIN users in the organization
            const adminUsers = await prisma.user.findMany({
              where: {
                organisationId: finalOrder.organisationId,
                role: 'ADMIN'
              },
              select: {
                id: true
              }
            });

            // Create notifications for each admin and emit real-time events
            if (adminUsers.length > 0) {
              for (const admin of adminUsers) {
                const notification = await notificationService.create({
                  userId: admin.id,
                  type: 'ORDER_STATUS_CHANGE',
                  priority: 'MEDIUM',
                  title: 'Order Completed',
                  message: `Order "${finalOrder.title}" has been completed successfully`,
                  orderId: finalOrder.id,
                  metadata: {
                    orderTitle: finalOrder.title,
                    completedAt: finalOrder.endTime,
                    clientName: finalOrder.client?.name,
                    clientEmail: finalOrder.client?.email,
                    status: 'COMPLETED'
                  }
                });
                
                // Notification service already emits the event
                console.log('✅ Notification created and emitted for admin:', admin.id);
              }
            }
            
            // Emit order status changed event
            emitToUser(finalOrder.clientId, 'order:status-changed', { 
              order: finalOrder, 
              oldStatus: 'IN_PROGRESS', 
              newStatus: 'COMPLETED' 
            });
            
            if (finalOrder.artistId) {
              emitToUser(finalOrder.artistId, 'order:status-changed', { 
                order: finalOrder, 
                oldStatus: 'IN_PROGRESS', 
                newStatus: 'COMPLETED' 
              });
            }
            
            emitToOrganization(finalOrder.organisationId, 'order:status-changed', { 
              order: finalOrder, 
              oldStatus: 'IN_PROGRESS', 
              newStatus: 'COMPLETED' 
            });

            return finalOrder;
          }
        }
      }
    }
  }
  
  return updatedOrder;
};

exports.deleteById = async (id) => {
  const deletedOrder = await prisma.order.delete({
    where: { 
      id: id
    }
  });
  
  return deletedOrder;
};

exports.getByClientId = async (clientId) => {
  const orders = await prisma.order.findMany({
    where: {
      clientId: clientId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      list: {
        select: {
          id: true,
          name: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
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
    }
  });
  
  return orders;
};

exports.getByArtistId = async (artistId) => {
  if (!artistId) {
    throw new Error("Artist ID is required");
  }
  
  const orders = await prisma.order.findMany({
    where: {
      OR: [
        {
          artistId: artistId
        },
        {
          workflowStageAssignments: {
            some: {
              artistId: artistId
            }
          }
        }
      ]
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      list: {
        select: {
          id: true,
          name: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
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
    }
  });
  
  return orders;
};

exports.getByListId = async (listId) => {
  const orders = await prisma.order.findMany({
    where: {
      listId: listId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      stageStatus: true,
      isVerified: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
      list: {
        select: {
          id: true,
          name: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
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
    }
  });
  
  return orders;
};

exports.getByWorkflowId = async (workflowId) => {
  const orders = await prisma.order.findMany({
    where: {
      workflowId: workflowId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
      createdAt: true,
      updatedAt: true,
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
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return orders;
};

exports.getByStageId = async (stageId) => {
  const orders = await prisma.order.findMany({
    where: {
      currentStageId: stageId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
      createdAt: true,
      updatedAt: true,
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
      workflow: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return orders;
};

exports.getByWorkflowIdAndStageId = async (workflowId, stageId) => {
  const orders = await prisma.order.findMany({
    where: {
      workflowId: workflowId,
      currentStageId: stageId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
      createdAt: true,
      updatedAt: true,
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
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return orders;
};

exports.assignArtist = async (orderId, artistId) => {
  const updatedOrder = await prisma.order.update({
    where: { 
      id: orderId
    },
    data: {
      artistId: artistId
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      createdAt: true,
      updatedAt: true,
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
          email: true,
          role: true
        }
      }
    }
  });
  
  return updatedOrder;
};

exports.scheduleOrder = async (orderId, scheduledStartTime, scheduledEndTime) => {
  const updatedOrder = await prisma.order.update({
    where: { 
      id: orderId
    },
    data: {
      scheduledStartTime: scheduledStartTime,
      scheduledEndTime: scheduledEndTime,
      scheduled: true
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      stageStatus: true,
      isVerified: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      createdAt: true,
      updatedAt: true,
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
  });
  
  return updatedOrder;
};

exports.addToList = async (orderId, listId) => {
  const updatedOrder = await prisma.order.update({
    where: { 
      id: orderId
    },
    data: {
      listId: listId,
      inList: true
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      listId: true,
      inList: true,
      createdAt: true,
      updatedAt: true,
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
      list: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  return updatedOrder;
};

exports.removeFromList = async (orderId) => {
  const updatedOrder = await prisma.order.update({
    where: { 
      id: orderId
    },
    data: {
      listId: null,
      inList: false
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      listId: true,
      inList: true,
      createdAt: true,
      updatedAt: true,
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
  });
  
  return updatedOrder;
};

exports.getUserById = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      organisationId: true,
      role: true
    }
  });
  
  return user;
};

exports.getListById = async (listId) => {
  const list = await prisma.list.findUnique({
    where: { id: listId },
    select: {
      id: true,
      userId: true,
      organisationId: true
    }
  });
  
  return list;
};

exports.assignWorkflow = async (orderId, workflowId, initialStageId) => {
  const updatedOrder = await prisma.order.update({
    where: { 
      id: orderId
    },
    data: {
      workflowId: workflowId,
      currentStageId: initialStageId,
      stageStatus: 'NOT_YET_STARTED'
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      isVerified: true,
      stageStatus: true,
      clientId: true,
      artistId: true,
      listId: true,
      organisationId: true,
      workflowId: true,
      currentStageId: true,
      tag: true,
      startTime: true,
      endTime: true,
      scheduledStartTime: true,
      scheduledEndTime: true,
      scheduled: true,
      inList: true,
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
          name: true,
          description: true,
          isActive: true
        }
      },
      currentStage: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true
        }
      },
      list: {
        select: {
          id: true,
          name: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  return updatedOrder;
};

exports.getCompleteOrderById = async (orderId) => {
  return await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      client: true,
      artist: true,
      list: true,
      organisation: true,
      workflow: {
        include: {
          stages: true
        }
      },
      currentStage: true,
      externalOrder: {
        include: {
          reviewedBy: true,
          referenceLinks: true,
          files: true,
          comments: {
            include: {
              user: true
            }
          }
        }
      },
      revisionRequest: {
        include: {
          requester: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          order: {
            select: {
              id: true,
              title: true,
              status: true
            }
          },
          externalOrder: {
            select: {
              id: true,
              title: true,
              externalOrderNumber: true,
              status: true
            }
          },
          service: {
            select: {
              id: true,
              serviceUniqueId: true,
              serviceName: true
            }
          },
          revisionFiles: {
            select: {
              id: true,
              fileName: true,
              fileType: true,
              fileSize: true,
              storageUrl: true,
              storageKey: true,
              description: true,
              createdAt: true
            }
          },
          revisionReferenceLinks: {
            select: {
              id: true,
              url: true,
              description: true,
              createdAt: true
            }
          }
        }
      },
      stageLogs: {
        include: {
          stage: true
        }
      },
      revisionRequests: {
        include: {
          requester: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          revisionFiles: {
            select: {
              id: true,
              fileName: true,
              fileType: true,
              fileSize: true,
              storageUrl: true,
              description: true,
              createdAt: true
            }
          },
          revisionReferenceLinks: {
            select: {
              id: true,
              url: true,
              description: true,
              createdAt: true
            }
          },
          convertedOrder: {
            select: {
              id: true,
              title: true,
              status: true,
              createdAt: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      },
      convertedFromRevision: {
        include: {
          requester: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          order: {
            select: {
              id: true,
              title: true,
              status: true
            }
          },
          externalOrder: {
            select: {
              id: true,
              title: true,
              externalOrderNumber: true,
              status: true
            }
          },
          revisionFiles: {
            select: {
              id: true,
              fileName: true,
              fileType: true,
              storageUrl: true
            }
          }
        }
      }
    }
  });
};

exports.updateCompleteOrder = async (orderId, orderData, externalOrderData) => {
  return await prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.order.update({
      where: { id: orderId },
      data: orderData
    });

    let updatedExternalOrder = null;
    if (externalOrderData && updatedOrder.externalOrderId) {
      updatedExternalOrder = await tx.externalOrder.update({
        where: { id: updatedOrder.externalOrderId },
        data: externalOrderData
      });
    }

    return { order: updatedOrder, externalOrder: updatedExternalOrder };
  });
};