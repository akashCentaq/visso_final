const service = require("../services/orderService");
const prisma = require("../prisma");
const { 
  emitOrderCreated, 
  emitOrderUpdated, 
  emitOrderStatusChanged 
} = require("../utils/socketEmitters");

exports.getOrders = async (req, res) => {
  try {
    let orders;
    
    // Super admins see all orders
    if (req.user.role === "SUPER_ADMIN" || req.user.role === "ADMIN") {
      orders = await service.getAll();
    } 
    // Admins see all orders in their organization
    // Artists see orders assigned to them
    else if (req.user.role === "ARTIST") {
      orders = await service.getByArtistId(req.user.id);
    } 
    // Clients see their own orders
    else {
      orders = await service.getByClientId(req.user.id);
    }
    
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getOrder = async (req, res) => {
  try {
    // Order already verified by middleware, available in req.order
    const order = req.order || await service.getById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }
    
    res.json({
      success: true,
      order
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getClientOrders = async (req, res) => {
  try {
    const targetClientId = req.params.clientId;
    
    // Super admins can view any client's orders
    if (req.user.role === "SUPER_ADMIN") {
      const orders = await service.getByClientId(targetClientId);
      return res.json({
        success: true,
        orders
      });
    }
    
    // Get target client to verify organization
    const targetClient = await service.getUserById(targetClientId);
    
    if (!targetClient) {
      return res.status(404).json({ 
        success: false,
        msg: "Client not found" 
      });
    }
    
    // Admins can view any client's orders in their organization
    if (req.user.role === "ADMIN") {
      const orders = await service.getByClientId(targetClientId);
      return res.json({
        success: true,
        orders
      });
    }
    
    // Clients can only view their own orders
    if (targetClientId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. You can only view your own orders." 
      });
    }
    
    const orders = await service.getByClientId(targetClientId);
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getArtistOrders = async (req, res) => {
  try {
    const targetArtistId = req.params.artistId;
    
    // Super admins can view any artist's orders
    if (req.user.role === "SUPER_ADMIN") {
      const orders = await service.getByArtistId(targetArtistId);
      return res.json({
        success: true,
        orders
      });
    }
    
    // Get target artist to verify organization
    const targetArtist = await service.getUserById(targetArtistId);
    
    if (!targetArtist) {
      return res.status(404).json({ 
        success: false,
        msg: "Artist not found" 
      });
    }
    
    // Admins can view any artist's orders in their organization
    if (req.user.role === "ADMIN") {
      const orders = await service.getByArtistId(targetArtistId);
      return res.json({
        success: true,
        orders
      });
    }
    
    // Artists can only view their own orders
    if (req.user.role === "ARTIST" && targetArtistId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. You can only view your own orders." 
      });
    }
    
    const orders = await service.getByArtistId(targetArtistId);
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getListOrders = async (req, res) => {
  try {
    const listId = req.params.listId;
    
    // Verify list exists and user has access
    const list = await service.getListById(listId);
    
    if (!list) {
      return res.status(404).json({ 
        success: false,
        msg: "List not found" 
      });
    }
    
    // Super admins can access any list
    if (req.user.role === "SUPER_ADMIN") {
      const orders = await service.getByListId(listId);
      return res.json({
        success: true,
        orders
      });
    }
    
    // Admins can access any list in their organization
    if (req.user.role === "ADMIN") {
      const orders = await service.getByListId(listId);
      return res.json({
        success: true,
        orders
      });
    }
    
    // Users can only access their own lists
    if (list.userId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. You can only view orders from your own lists." 
      });
    }
    
    const orders = await service.getByListId(listId);
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getWorkflowOrders = async (req, res) => {
  try {
    const workflowId = req.params.workflowId;
    
    // Get workflow to verify access
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId }
    });
    
    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }
    
    // Super admins can access any workflow
    if (req.user.role === "SUPER_ADMIN") {
      const orders = await service.getByWorkflowId(workflowId);
      return res.json({
        success: true,
        orders
      });
    }
    
    const orders = await service.getByWorkflowId(workflowId);
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getStageOrders = async (req, res) => {
  try {
    const stageId = req.params.stageId;
    
    // Get stage to verify access
    const stage = await prisma.stage.findUnique({
      where: { id: stageId }
    });
    
    if (!stage) {
      return res.status(404).json({ 
        success: false,
        msg: "Stage not found" 
      });
    }
    
    // Super admins can access any stage
    if (req.user.role === "SUPER_ADMIN") {
      const orders = await service.getByStageId(stageId);
      return res.json({
        success: true,
        orders
      });
    }
    
    const orders = await service.getByStageId(stageId);
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getWorkflowStageOrders = async (req, res) => {
  try {
    const { workflowId, stageId } = req.params;
    
    // Get workflow and stage to verify access
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId }
    });
    
    const stage = await prisma.stage.findUnique({
      where: { id: stageId }
    });
    
    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }
    
    if (!stage) {
      return res.status(404).json({ 
        success: false,
        msg: "Stage not found" 
      });
    }
    
    // Super admins can access any workflow/stage combination
    if (req.user.role === "SUPER_ADMIN") {
      const orders = await service.getByWorkflowIdAndStageId(workflowId, stageId);
      return res.json({
        success: true,
        orders
      });
    }
    
    const orders = await service.getByWorkflowIdAndStageId(workflowId, stageId);
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.createOrder = async (req, res) => {
  try {
    // Automatically set clientId and organisationId from authenticated user
    const orderData = {
      ...req.body,
      clientId: req.user.id,
      organisationId: req.user.organisationId,
      status: req.body.status || "PENDING"
    };
    
    // Validate required fields
    if (!orderData.title) {
      return res.status(400).json({ 
        success: false,
        msg: "Order title is required" 
      });
    }
    
    // If listId provided, verify user owns the list
    if (orderData.listId) {
      const list = await service.getListById(orderData.listId);
      if (!list) {
        return res.status(404).json({ 
          success: false,
          msg: "List not found" 
        });
      }
      
      if (list.userId !== req.user.id) {
        return res.status(403).json({ 
          success: false,
          msg: "Access denied. You don't have access to this list." 
        });
      }
      
      orderData.inList = true;
    }
    
    const newOrder = await service.create(orderData);
    
    // Emit real-time event
    emitOrderCreated(newOrder);
    
    res.status(201).json({ 
      success: true,
      msg: "Order created successfully", 
      order: newOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Order already verified by middleware
    const existingOrder = req.order || await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    // Prevent changing immutable fields
    // Only admins can change artistId through this endpoint
    if (updateData.artistId && req.user.role !== "ADMIN" && req.user.role !== "SUPER_ADMIN") {
      delete updateData.artistId;
    }

    // Track status change
    const oldStatus = existingOrder.status;
    const updatedOrder = await service.updateById(id, updateData);
    
    // Emit real-time events
    emitOrderUpdated(updatedOrder, updateData);
    
    // If status changed, emit specific status change event
    if (updateData.status && oldStatus !== updateData.status) {
      emitOrderStatusChanged(updatedOrder, oldStatus, updateData.status);
    }
    
    res.json({ 
      success: true,
      msg: "Order updated successfully", 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Order already verified by middleware
    const existingOrder = req.order || await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    await service.deleteById(id);
    res.json({ 
      success: true,
      msg: "Order deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.assignArtist = async (req, res) => {
  try {
    const { id } = req.params;
    const { artistId } = req.body;

    if (!artistId) {
      return res.status(400).json({ 
        success: false,
        msg: "Artist ID is required" 
      });
    }

    // Order already verified by middleware
    const existingOrder = req.order || await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    // Verify artist exists and is in same organization
    const artist = await service.getUserById(artistId);
    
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

    const updatedOrder = await service.assignArtist(id, artistId);
    
    // Emit real-time event
    emitOrderUpdated(updatedOrder, { assignedToId: artistId });
    
    res.json({ 
      success: true,
      msg: "Artist assigned successfully", 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.scheduleOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { scheduledStartTime, scheduledEndTime } = req.body;

    if (!scheduledStartTime || !scheduledEndTime) {
      return res.status(400).json({ 
        success: false,
        msg: "Both scheduledStartTime and scheduledEndTime are required" 
      });
    }

    // Order already verified by middleware
    const existingOrder = req.order || await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    // Validate dates
    const startDate = new Date(scheduledStartTime);
    const endDate = new Date(scheduledEndTime);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ 
        success: false,
        msg: "Invalid date format" 
      });
    }
    
    if (endDate <= startDate) {
      return res.status(400).json({ 
        success: false,
        msg: "End time must be after start time" 
      });
    }

    const updatedOrder = await service.scheduleOrder(id, scheduledStartTime, scheduledEndTime);
    res.json({ 
      success: true,
      msg: "Order scheduled successfully", 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.addToList = async (req, res) => {
  try {
    const { id } = req.params;
    const { listId } = req.body;

    if (!listId) {
      return res.status(400).json({ 
        success: false,
        msg: "List ID is required" 
      });
    }

    const existingOrder = await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    // Verify list exists and user has access
    const list = await service.getListById(listId);
    
    if (!list) {
      return res.status(404).json({ 
        success: false,
        msg: "List not found" 
      });
    }
    
    // Super admins can add to any list
    if (req.user.role !== "SUPER_ADMIN") {
      // Non-admins can only add to their own lists
      if (req.user.role !== "ADMIN" && list.userId !== req.user.id) {
        return res.status(403).json({ 
          success: false,
          msg: "You can only add orders to your own lists" 
        });
      }
    }

    const updatedOrder = await service.addToList(id, listId);
    res.json({ 
      success: true,
      msg: "Order added to list successfully", 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.removeFromList = async (req, res) => {
  try {
    const { id } = req.params;

    const existingOrder = await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    // Verify access permissions
    // Super admins can remove from any list
    if (req.user.role !== "SUPER_ADMIN") {
      // Admins can remove from any list
      if (req.user.role !== "ADMIN") {
        // For non-admins, verify list ownership if order is in a list
        if (existingOrder.listId) {
          const list = await service.getListById(existingOrder.listId);
          
          if (!list) {
            return res.status(404).json({ 
              success: false,
              msg: "List not found" 
            });
          }
          
          // Check if user owns the list or owns the order
          if (list.userId !== req.user.id && existingOrder.clientId !== req.user.id) {
            return res.status(403).json({ 
              success: false,
              msg: "Access denied. You can only remove orders from your own lists or your own orders." 
            });
          }
        }
      }
    }

    if (!existingOrder.listId) {
      return res.status(400).json({ 
        success: false,
        msg: "Order is not in any list" 
      });
    }

    const updatedOrder = await service.removeFromList(id);
    res.json({ 
      success: true,
      msg: "Order removed from list successfully", 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.assignWorkflow = async (req, res) => {
  try {
    const { id } = req.params;
    const { workflowId } = req.body;

    if (!workflowId) {
      return res.status(400).json({ 
        success: false,
        msg: "Workflow ID is required" 
      });
    }

    // Order already verified by middleware
    const existingOrder = req.order || await service.getById(id);
    
    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found" 
      });
    }

    // Verify workflow exists and is in the same organization
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      include: {
        workflowStages: {
          orderBy: { order: 'asc' },
          take: 1 // Get only the first stage
        }
      }
    });
    
    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found" 
      });
    }

    // Check if workflow is active
    if (!workflow.isActive) {
      return res.status(400).json({ 
        success: false,
        msg: "Cannot assign an inactive workflow" 
      });
    }

    // Check if workflow has stages
    if (!workflow.workflowStages || workflow.workflowStages.length === 0) {
      return res.status(400).json({ 
        success: false,
        msg: "Workflow has no stages defined" 
      });
    }

    // Get the first stage of the workflow
    const firstStage = workflow.workflowStages[0];

    const updatedOrder = await service.assignWorkflow(
      id, 
      workflowId, 
      firstStage.stageId
    );
    
    res.json({ 
      success: true,
      msg: "Workflow assigned successfully", 
      order: updatedOrder 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// In orderController.js - Replace the getCompleteOrderDetails function (lines 886-1083)

exports.getCompleteOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const organisationId = req.user.organisationId;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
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
            name: true,
            email: true,
            phone: true,
            address: true
          }
        },
        list: {
          select: {
            id: true,
            name: true,
            userId: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        workflow: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
            workflowStages: {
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
              },
              orderBy: {
                order: 'asc'
              }
            }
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
        service: {
          select: {
            id: true,
            serviceUniqueId: true,
            serviceName: true,
            workflowId: true
          }
        },
        stageLogs: {
          select: {
            id: true,
            stageId: true,
            status: true,
            startTime: true,
            endTime: true,
            notes: true,
            stage: {
              select: {
                id: true,
                name: true,
                color: true
              }
            },
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true
              }
            }
          },
          orderBy: {
            startTime: 'desc'
          }
        },
        workflowStageAssignments: {
          select: {
            id: true,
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
            },
            workflowStage: {
              select: {
                id: true,
                order: true,
                stage: {
                  select: {
                    id: true,
                    name: true,
                    description: true
                  }
                }
              }
            }
          }
        },
        externalOrder: {
          select: {
            id: true,
            externalOrderId: true,
            externalOrderNumber: true,
            title: true,
            description: true,
            originalStatus: true,
            status: true,
            priority: true,
            currentVersion: true,
            revisionCount: true,
            deadline: true,
            completedAt: true,
            externalCreatedAt: true,
            externalUpdatedAt: true,
            receivedAt: true,
            reviewedAt: true,
            convertedAt: true,
            clientExternalId: true,
            clientFullName: true,
            clientEmail: true,
            clientRole: true,
            artistExternalId: true,
            artistFullName: true,
            artistEmail: true,
            artistRole: true,
            reviewedBy: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true
              }
            },
            service: {
              select: {
                id: true,
                serviceUniqueId: true,
                serviceName: true
              }
            },
            referenceLinks: {
              select: {
                id: true,
                externalLinkId: true,
                url: true,
                description: true,
                createdAt: true
              }
            },
            files: {
              select: {
                id: true,
                externalFileId: true,
                fileName: true,
                fileType: true,
                fileSize: true,
                storageUrl: true,
                fileCategory: true,
                uploadedBy: true,
                createdAt: true
              }
            },
            comments: {
              select: {
                id: true,
                comment: true,
                createdAt: true,
                updatedAt: true,
                user: {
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
            }
          }
        },
        revisionRequest: {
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
                uploadedBy: true,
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
        }
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        msg: "Order not found"
      });
    }

    if (userRole === 'CLIENT' && order.clientId !== userId) {
      return res.status(403).json({
        success: false,
        msg: "Access denied"
      });
    }

    return res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Error fetching complete order details:", error);
    return res.status(500).json({
      success: false,
      msg: "Error fetching complete order details",
      error: error.message
    });
  }
};

exports.updateCompleteOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const organisationId = req.user.organisationId;

    const {
      // Order fields
      title,
      description,
      status,
      stageStatus,
      tag,
      artistId,
      currentStageId,
      workflowId,
      scheduledStartTime,
      scheduledEndTime,
      // External order fields
      externalOrderData
    } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        clientId: true,
        artistId: true,
        organisationId: true,
        externalOrderId: true
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        msg: "Order not found"
      });
    }

    if (userRole === 'CLIENT' && order.clientId !== userId) {
      return res.status(403).json({
        success: false,
        msg: "Access denied"
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const orderUpdateData = {};
      
      if (title !== undefined) orderUpdateData.title = title;
      if (description !== undefined) orderUpdateData.description = description;
      if (status !== undefined) orderUpdateData.status = status;
      if (stageStatus !== undefined) orderUpdateData.stageStatus = stageStatus;
      if (tag !== undefined) orderUpdateData.tag = tag;
      if (artistId !== undefined) orderUpdateData.artistId = artistId;
      if (currentStageId !== undefined) orderUpdateData.currentStageId = currentStageId;
      if (workflowId !== undefined) orderUpdateData.workflowId = workflowId;
      if (scheduledStartTime !== undefined) orderUpdateData.scheduledStartTime = scheduledStartTime;
      if (scheduledEndTime !== undefined) orderUpdateData.scheduledEndTime = scheduledEndTime;

      if (scheduledStartTime || scheduledEndTime) {
        orderUpdateData.scheduled = true;
      }

      const updatedOrder = await tx.order.update({
        where: { id },
        data: orderUpdateData,
        include: {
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
          workflow: {
            select: {
              id: true,
              name: true
            }
          },
          currentStage: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      let updatedExternalOrder = null;
      if (order.externalOrderId && externalOrderData) {
        const externalUpdateData = {};
        
        if (externalOrderData.title !== undefined) externalUpdateData.title = externalOrderData.title;
        if (externalOrderData.description !== undefined) externalUpdateData.description = externalOrderData.description;
        if (externalOrderData.status !== undefined) externalUpdateData.status = externalOrderData.status;
        if (externalOrderData.priority !== undefined) externalUpdateData.priority = externalOrderData.priority;
        if (externalOrderData.deadline !== undefined) externalUpdateData.deadline = externalOrderData.deadline ? new Date(externalOrderData.deadline) : null;

        updatedExternalOrder = await tx.externalOrder.update({
          where: { id: order.externalOrderId },
          data: externalUpdateData,
          select: {
            id: true,
            externalOrderId: true,
            externalOrderNumber: true,
            title: true,
            description: true,
            status: true,
            priority: true,
            deadline: true,
            updatedAt: true
          }
        });
      }

      return {
        order: updatedOrder,
        externalOrder: updatedExternalOrder
      };
    });

    return res.status(200).json({
      success: true,
      msg: "Order updated successfully",
      ...result
    });

  } catch (error) {
    console.error("Error updating complete order details:", error);
    return res.status(500).json({
      success: false,
      msg: "Error updating complete order details",
      error: error.message
    });
  }
};

