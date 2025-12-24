const prisma = require("../prisma");
const notificationService = require("./notificationService");
const axios = require("axios");

exports.receiveExternalOrder = async (data, externalOrgId) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check/Create Organization
    let organisation = await tx.organisation.findFirst({
      where: { 
        OR: [
          { id: externalOrgId.toString() },
          { email: data.organization.contact_email }
        ]
      }
    });

    if (!organisation) {
      console.log('Creating new organization:', data.organization.name);
      organisation = await tx.organisation.create({
        data: {
          id: externalOrgId.toString(),
          name: data.organization.name,
          email: data.organization.contact_email,
          phone: data.organization.contact_phone,
          address: data.organization.address
        }
      });
    } else {
      console.log('Organization already exists:', organisation.name);
    }

    const organisationId = organisation.id;

    // 2. Check/Create Client User
    let clientUser = await tx.user.findFirst({
      where: {
        email: data.client.email,
        organisationId: organisationId
      }
    });

    if (!clientUser) {
      console.log('Creating new client user:', data.client.email);
      const bcrypt = require('bcrypt');
      const defaultPassword = await bcrypt.hash('ChangeMe@123', 10);
      
      clientUser = await tx.user.create({
        data: {
          email: data.client.email,
          name: data.client.full_name || data.client.email.split('@')[0],
          password: defaultPassword,
          role: 'CLIENT',
          organisationId: organisationId
        }
      });
    } else {
      console.log('Client user already exists:', clientUser.email);
    }

    // 3. Check/Create Service and Workflow (if service data exists)
    let service = null;
    let createdService = false;
    
    if (data.service && data.service.service_unique_id) {
      // Check if service already exists
      service = await tx.service.findUnique({
        where: {
          serviceUniqueId: data.service.service_unique_id
        },
        include: {
          workflow: true
        }
      });

      if (!service) {
        console.log('Creating new service:', data.service.service_name);
        
        // Create a default workflow for this service
        const workflow = await tx.workflow.create({
          data: {
            name: `${data.service.service_name} Workflow`,
            description: `Default workflow for ${data.service.service_name}`,
            organisationId: organisationId,
            createdById: clientUser.id,
            isActive: true
          }
        });

        // Create the service linked to the workflow
        service = await tx.service.create({
          data: {
            serviceUniqueId: data.service.service_unique_id,
            serviceName: data.service.service_name,
            workflowId: workflow.id
          },
          include: {
            workflow: true
          }
        });
        
        createdService = true;
      } else {
        console.log('Service already exists:', service.serviceName);
      }
    }

    // 4. Create External Order (now linked to service)
    const externalOrder = await tx.externalOrder.create({
      data: {
        externalOrderId: parseInt(data.order_id),
        externalOrderNumber: data.order_number,
        title: data.title,
        description: data.description || '',
        originalStatus: data.status,
        priority: data.priority.toUpperCase(),
        currentVersion: data.current_version,
        revisionCount: data.revision_count,
        deadline: data.deadline ? new Date(data.deadline) : null,
        completedAt: data.completed_at ? new Date(data.completed_at) : null,
        externalCreatedAt: new Date(data.created_at),
        externalUpdatedAt: data.updated_at ? new Date(data.updated_at) : null,
        
        clientExternalId: data.client.id,
        clientFullName: data.client.full_name || '',
        clientEmail: data.client.email,
        clientRole: data.client.role,
        
        artistExternalId: data.assigned_artist?.id,
        artistFullName: data.assigned_artist?.full_name,
        artistEmail: data.assigned_artist?.email,
        artistRole: data.assigned_artist?.role,
        
        organisation: {
          connect: { id: organisationId }
        },
        
        // Connect to service if it exists
        ...(service && {
          service: {
            connect: { id: service.id }
          }
        }),
        
        referenceLinks: {
          create: data.reference_links.map(link => ({
            externalLinkId: link.id,
            url: link.url,
            description: link.description,
            createdAt: new Date(link.created_at)
          }))
        },
        
        files: {
          create: data.files.map(file => ({
            externalFileId: file.id,
            fileName: file.file_name,
            fileType: file.file_type,
            fileSize: file.file_size ? BigInt(file.file_size) : null,
            storageUrl: file.storage_url,
            fileCategory: file.file_category.toUpperCase(),
            uploadedBy: file.uploaded_by,
            createdAt: new Date(file.created_at)
          }))
        }
      },
      select: {
        id: true,
        externalOrderId: true,
        externalOrderNumber: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        deadline: true,
        receivedAt: true,
        clientFullName: true,
        clientEmail: true,
        artistFullName: true,
        artistEmail: true,
        organisation: {
          select: {
            id: true,
            name: true,
            email: true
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
        referenceLinks: {
          select: {
            id: true,
            url: true,
            description: true,
            createdAt: true
          }
        },
        files: {
          select: {
            id: true,
            fileName: true,
            fileType: true,
            fileSize: true,
            storageUrl: true,
            fileCategory: true,
            createdAt: true
          }
        }
      }
    });
    
    // Create notifications for all ADMIN users in the organization
    const adminUsers = await tx.user.findMany({
      where: {
        organisationId: organisationId,
        role: 'ADMIN'
      },
      select: {
        id: true
      }
    });
    
    // Create notifications for each admin individually so we can emit events
    if (adminUsers.length > 0) {
      for (const admin of adminUsers) {
        const notification = await notificationService.create({
          userId: admin.id,
          type: 'EXTERNAL_ORDER_RECEIVED',
          priority: externalOrder.priority === 'URGENT' ? 'URGENT' : externalOrder.priority === 'HIGH' ? 'HIGH' : 'MEDIUM',
          title: 'New External Order Received',
          message: `External order "${externalOrder.title}" has been received from ${externalOrder.clientFullName || externalOrder.clientEmail}`,
          externalOrderId: externalOrder.id,
          metadata: {
            externalOrderNumber: externalOrder.externalOrderNumber,
            clientEmail: externalOrder.clientEmail,
            deadline: externalOrder.deadline,
            priority: externalOrder.priority
          }
        });
        
        // Notification service already emits the event
        console.log('✅ External order notification created and emitted for admin:', admin.id);
      }
    }
    
    return {
      externalOrder,
      createdOrganisation: !organisation,
      createdClient: !clientUser,
      createdService: createdService
    };
  });
};

exports.getAll = async () => {
  const orders = await prisma.externalOrder.findMany({
    where: {},
    select: {
      id: true,
      externalOrderId: true,
      externalOrderNumber: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      deadline: true,
      receivedAt: true,
      reviewedAt: true,
      convertedAt: true,
      clientFullName: true,
      clientEmail: true,
      artistFullName: true,
      artistEmail: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      comments: {
        select: {
          id: true,
          comment: true,
          createdAt: true,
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
      },
      _count: {
        select: {
          referenceLinks: true,
          files: true,
          comments: true
        }
      }
    },
    orderBy: {
      receivedAt: 'desc'
    }
  });
  
  return orders;
};

exports.getByStatus = async (status) => {
  const orders = await prisma.externalOrder.findMany({
    where: { 
      status 
    },
    select: {
      id: true,
      externalOrderId: true,
      externalOrderNumber: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      deadline: true,
      receivedAt: true,
      reviewedAt: true,
      convertedAt: true,
      clientFullName: true,
      clientEmail: true,
      artistFullName: true,
      artistEmail: true,
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      _count: {
        select: {
          referenceLinks: true,
          files: true,
          comments: true
        }
      }
    },
    orderBy: {
      receivedAt: 'desc'
    }
  });
  
  return orders;
};

exports.getById = async (id) => {
  const order = await prisma.externalOrder.findUnique({
    where: { id },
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
      organisationId: true,
      clientExternalId: true,
      clientFullName: true,
      clientEmail: true,
      clientRole: true,
      artistExternalId: true,
      artistFullName: true,
      artistEmail: true,
      artistRole: true,
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      convertedOrder: {
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true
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
  });
  
  return order;
};

exports.addComment = async (externalOrderId, userId, comment) => {
  const newComment = await prisma.externalOrderComment.create({
    data: {
      externalOrderId,
      userId,
      comment
    },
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
    }
  });
  
  return newComment;
};

exports.updateStatus = async (id, status, userId) => {
  const data = { status };
  
  if (status === 'REVIEWED') {
    data.reviewedAt = new Date();
    data.reviewedById = userId;
  }
  
  const order = await prisma.externalOrder.update({
    where: { id },
    data,
    select: {
      id: true,
      externalOrderNumber: true,
      title: true,
      status: true,
      reviewedAt: true,
      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  return order;
};

exports.convertToOrder = async (externalOrderId, userId, organisationId, additionalData = {}) => {
  // Store externalOrderNumber for later use
  let externalOrderNumber = null;
  
  return await prisma.$transaction(async (tx) => {
    const externalOrder = await tx.externalOrder.findUnique({
      where: { id: externalOrderId },
      include: {
        referenceLinks: true,
        files: true,
        service: true  // Include service data
      }
    });

    console.log('External Order fetched for conversion:', externalOrder);
    
    if (!externalOrder) {
      throw new Error('External order not found');
    }
    
    if (externalOrder.status === 'CONVERTED') {
      throw new Error('Order already converted');
    }
    
    // Store for later use outside transaction
    externalOrderNumber = externalOrder.externalOrderNumber;
    
    const order = await tx.order.create({
      data: {
        title: externalOrder.title,
        description: externalOrder.description,
        status: 'PENDING',
        clientId: additionalData.clientId || userId,
        artistId: additionalData.artistId,
        organisationId: organisationId,
        workflowId: additionalData.workflowId || externalOrder.service?.workflowId,  // Use service's workflow if not provided
        listId: additionalData.listId,
        serviceId: externalOrder.serviceId,  // Link to the same service as external order
        tag: additionalData.tag,
        scheduledStartTime: externalOrder.deadline,
        externalOrderId: externalOrder.id
      },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        clientId: true,
        artistId: true,
        organisationId: true,
        workflowId: true,
        listId: true,
        serviceId: true,
        tag: true,
        scheduledStartTime: true,
        createdAt: true,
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
        service: {
          select: {
            id: true,
            serviceUniqueId: true,
            serviceName: true,
            workflowId: true
          }
        }
      }
    });
    
    // Find image files from external order (filter for image files only)
    const imageFiles = externalOrder.files.filter(file => {
      const fileType = file.fileType?.toLowerCase() || '';
      const fileName = file.fileName?.toLowerCase() || '';
      return fileType.includes('image') || 
             fileName.endsWith('.jpg') || 
             fileName.endsWith('.jpeg') || 
             fileName.endsWith('.png') || 
             fileName.endsWith('.gif') || 
             fileName.endsWith('.webp') ||
             fileName.endsWith('.svg');
    });
    
    // If there are image files, pick one randomly and create cover image
    if (imageFiles.length > 0) {
      const randomIndex = Math.floor(Math.random() * imageFiles.length);
      const selectedImage = imageFiles[randomIndex];
      
      await tx.orderCoverImage.create({
        data: {
          orderId: order.id,
          imageUrl: selectedImage.storageUrl,
          imageName: selectedImage.fileName,
          fileSize: selectedImage.fileSize,
          mimeType: selectedImage.fileType
        }
      });
      
      console.log(`Cover image set for order ${order.id}: ${selectedImage.fileName}`);
    }
    
    // Update external order status
    await tx.externalOrder.update({
      where: { id: externalOrderId },
      data: {
        status: 'CONVERTED',
        convertedAt: new Date()
      }
    });
    
    return order;
  }).then(async (order) => {
    // After successful transaction, notify external server
    try {
      const externalApiBaseUrl = process.env.EXTERNAL_SERVICE_URL?.replace('/services/external', '') || 'http://192.168.18.92:5050';
      const externalApiKey = process.env.EXTERNAL_SERVICE_API_KEY || 'your-secure-random-api-key-here';
      const externalOrderIdValue = externalOrderNumber || externalOrderId;
      console.log('i am order number', externalOrderNumber)
      console.log('i am external order id', externalOrderId)
      
      const notifyUrl = `${externalApiBaseUrl}/orders/external/${externalOrderIdValue}/set-in-progress`;
      
      console.log(`Notifying external server at: ${notifyUrl}`);
      
      await axios.post(notifyUrl, {
        notes: `Order converted and started processing. Internal Order ID: ${order.id}`
      }, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': externalApiKey
        },
        timeout: 5000 // 5 second timeout
      });
      
      console.log(`Successfully notified external server for external order ${externalOrderIdValue}`);
    } catch (externalError) {
      // Log the error but don't fail the conversion
      console.error('Failed to notify external server:', externalError.message);
      if (externalError.response) {
        console.error('Response status:', externalError.response.status);
        console.error('Response data:', externalError.response.data);
      }
    }
    
    return order;
  });
};

exports.getOrderVersionMapping = async (externalOrderId) => {
  // Fetch the external order with its converted order and revision requests
  const externalOrder = await prisma.externalOrder.findUnique({
    where: { id: externalOrderId },
    include: {
      convertedOrder: true,
      revisionRequests: {
        where: {
          converted: true,
          convertedOrderId: { not: null }
        },
        include: {
          convertedOrder: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      }
    }
  });

  if (!externalOrder) {
    return null;
  }

  const result = {
    externalOrderId: externalOrder.id,
    externalOrderNumber: externalOrder.externalOrderNumber,
    versions: []
  };

  // Add the main order as Version 1
  if (externalOrder.convertedOrder) {
    result.versions.push({
      version: 1,
      orderId: externalOrder.convertedOrder.id,
      orderTitle: externalOrder.convertedOrder.title,
      orderStatus: externalOrder.convertedOrder.status,
      createdAt: externalOrder.convertedOrder.createdAt
    });
  }

  // Add revision orders as Version 2, 3, 4, etc.
  externalOrder.revisionRequests.forEach((revision, index) => {
    if (revision.convertedOrder) {
      result.versions.push({
        version: index + 2,
        orderId: revision.convertedOrder.id,
        orderTitle: revision.convertedOrder.title,
        orderStatus: revision.convertedOrder.status,
        revisionRequestId: revision.id,
        revisionNotes: revision.revisionNotes,
        createdAt: revision.convertedOrder.createdAt
      });
    }
  });

  return result;
};

exports.markOrdersAsUploaded = async (externalOrderNumber) => {
  return await prisma.$transaction(async (tx) => {
    // Find the external order
    const externalOrder = await tx.externalOrder.findUnique({
      where: { externalOrderNumber: externalOrderNumber },
      include: {
        convertedOrder: true,
        revisionRequests: {
          where: {
            converted: true
          },
          include: {
            convertedOrder: true
          }
        }
      }
    });

    if (!externalOrder) {
      throw new Error('External order not found');
    }

    const updatedOrders = [];

    // Update the main converted order if it exists
    if (externalOrder.convertedOrder) {
      const updatedOrder = await tx.order.update({
        where: { id: externalOrder.convertedOrder.id },
        data: { 
          status: 'UPLOADED',
          stageStatus: 'COMPLETED'
        }
      });
      updatedOrders.push({
        orderId: updatedOrder.id,
        title: updatedOrder.title,
        previousStatus: externalOrder.convertedOrder.status,
        previousStageStatus: externalOrder.convertedOrder.stageStatus,
        newStatus: 'UPLOADED',
        newStageStatus: 'COMPLETED',
        type: 'main'
      });
    }

    // Update all converted revision orders
    for (const revision of externalOrder.revisionRequests) {
      if (revision.convertedOrder) {
        const updatedOrder = await tx.order.update({
          where: { id: revision.convertedOrder.id },
          data: { 
            status: 'UPLOADED',
            stageStatus: 'COMPLETED'
          }
        });
        updatedOrders.push({
          orderId: updatedOrder.id,
          title: updatedOrder.title,
          previousStatus: revision.convertedOrder.status,
          previousStageStatus: revision.convertedOrder.stageStatus,
          newStatus: 'UPLOADED',
          newStageStatus: 'COMPLETED',
          type: 'revision',
          revisionId: revision.id
        });
      }
    }

    return {
      externalOrderId: externalOrder.externalOrderId,
      externalOrderNumber: externalOrder.externalOrderNumber,
      updatedOrdersCount: updatedOrders.length,
      updatedOrders
    };
  });
};