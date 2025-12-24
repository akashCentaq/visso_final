const prisma = require("../prisma");

// Get all revision requests
exports.getAll = () => prisma.revisionRequest.findMany({
  select: {
    id: true,
    orderId: true,
    externalOrderId: true,
    serviceId: true,
    requestedBy: true,
    revisionNotes: true,
    forVersion: true,
    nextVersion: true,
    status: true,
    converted: true,
    convertedOrderId: true,
    createdAt: true,
    completedAt: true,
    updatedAt: true,
    order: {
      select: {
        id: true,
        title: true,
        status: true,
        clientId: true,
        artistId: true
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
        serviceName: true,
        serviceUniqueId: true
      }
    },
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
});

// Get revision requests by organization
exports.getByOrganisation = async (organisationId) => {
  const revisionRequests = await prisma.revisionRequest.findMany({
    where: {
      OR: [
        {
          order: {
            organisationId: organisationId
          }
        },
        {
          externalOrder: {
            organisationId: organisationId
          }
        }
      ]
    },
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true,
          clientId: true,
          artistId: true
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
          serviceName: true,
          serviceUniqueId: true
        }
      },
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
  });
  
  return revisionRequests;
};

// Get revision request by ID
exports.getById = async (id) => {
  const revisionRequest = await prisma.revisionRequest.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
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
      },
      externalOrder: {
        select: {
          id: true,
          title: true,
          description: true,
          externalOrderNumber: true,
          status: true,
          organisationId: true
        }
      },
      service: {
        select: {
          id: true,
          serviceName: true,
          serviceUniqueId: true
        }
      },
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
          storageKey: true,
          description: true,
          uploadedBy: true,
          createdAt: true,
          uploader: {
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
      },
      revisionReferenceLinks: {
        select: {
          id: true,
          url: true,
          description: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });
  
  return revisionRequest;
};

// Get revision requests by order ID
exports.getByOrderId = async (orderId) => {
  const revisionRequests = await prisma.revisionRequest.findMany({
    where: {
      orderId: orderId
    },
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      requester: {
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
          serviceName: true,
          serviceUniqueId: true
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
  });
  
  return revisionRequests;
};

// Get revision requests by external order ID
exports.getByExternalOrderId = async (externalOrderId) => {
  const revisionRequests = await prisma.revisionRequest.findMany({
    where: {
      externalOrderId: externalOrderId
    },
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      requester: {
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
          serviceName: true,
          serviceUniqueId: true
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
  });
  
  return revisionRequests;
};

// Get revision requests by service ID
exports.getByServiceId = async (serviceId) => {
  const revisionRequests = await prisma.revisionRequest.findMany({
    where: {
      serviceId: serviceId
    },
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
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
  });
  
  return revisionRequests;
};

// Create a new revision request
exports.create = async (data) => {
  const newRevisionRequest = await prisma.revisionRequest.create({
    data: data,
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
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
          serviceName: true,
          serviceUniqueId: true
        }
      },
      requester: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  return newRevisionRequest;
};

// Update revision request by ID
exports.updateById = async (id, updateData) => {
  const updatedRevisionRequest = await prisma.revisionRequest.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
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
          serviceName: true,
          serviceUniqueId: true
        }
      },
      requester: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });
  
  return updatedRevisionRequest;
};

// Delete revision request by ID
exports.deleteById = async (id) => {
  return await prisma.revisionRequest.delete({
    where: { 
      id: id
    }
  });
};

// Create revision file
exports.createRevisionFile = async (data) => {
  const newRevisionFile = await prisma.revisionFile.create({
    data: data,
    select: {
      id: true,
      revisionRequestId: true,
      fileName: true,
      fileType: true,
      fileSize: true,
      storageUrl: true,
      storageKey: true,
      description: true,
      uploadedBy: true,
      createdAt: true,
      uploader: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });
  
  return newRevisionFile;
};

// Delete revision file by ID
exports.deleteRevisionFileById = async (id) => {
  return await prisma.revisionFile.delete({
    where: { 
      id: id
    }
  });
};

// Create revision reference link
exports.createRevisionReferenceLink = async (data) => {
  const newRevisionReferenceLink = await prisma.revisionReferenceLink.create({
    data: data,
    select: {
      id: true,
      revisionRequestId: true,
      url: true,
      description: true,
      createdAt: true
    }
  });
  
  return newRevisionReferenceLink;
};

// Delete revision reference link by ID
exports.deleteRevisionReferenceLinkById = async (id) => {
  return await prisma.revisionReferenceLink.delete({
    where: { 
      id: id
    }
  });
};

// Get order by ID (for validation)
exports.getOrderById = async (orderId) => {
  return await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      organisationId: true,
      clientId: true,
      artistId: true
    }
  });
};

// Get external order by ID (for validation)
exports.getExternalOrderById = async (externalOrderId) => {
  return await prisma.externalOrder.findUnique({
    where: { id: externalOrderId },
    select: {
      id: true,
      organisationId: true
    }
  });
};

// Get service by ID (for validation)
exports.getServiceById = async (serviceId) => {
  return await prisma.service.findUnique({
    where: { id: serviceId },
    select: {
      id: true,
      serviceName: true,
      workflow: {
        select: {
          organisationId: true
        }
      }
    }
  });
};

// Get unconverted external orders and revisions
exports.getUnconvertedExternalOrdersAndRevisions = async () => {
  // Get unconverted external orders
  const externalOrders = await prisma.externalOrder.findMany({
    where: {
      convertedAt: null
    },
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
      reviewedById: true,
      organisationId: true,
      serviceId: true,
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
          email: true
        }
      },
      service: {
        select: {
          id: true,
          serviceName: true,
          serviceUniqueId: true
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

  // Get unconverted revision requests
  const revisionRequests = await prisma.revisionRequest.findMany({
    where: {
      converted: false
    },
    select: {
      id: true,
      orderId: true,
      externalOrderId: true,
      serviceId: true,
      requestedBy: true,
      revisionNotes: true,
      forVersion: true,
      nextVersion: true,
      status: true,
      converted: true,
      convertedOrderId: true,
      createdAt: true,
      completedAt: true,
      updatedAt: true,
      order: {
        select: {
          id: true,
          title: true,
          status: true,
          clientId: true,
          artistId: true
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
          serviceName: true,
          serviceUniqueId: true
        }
      },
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
  });

  return {
    externalOrders,
    revisionRequests
  };
};

// Convert revision request to order
exports.convertToOrder = async (revisionRequestId, userId, additionalData = {}) => {
  return await prisma.$transaction(async (tx) => {
    const revisionRequest = await tx.revisionRequest.findUnique({
      where: { id: revisionRequestId },
      include: {
        order: {
          select: {
            id: true,
            title: true,
            clientId: true,
            artistId: true,
            serviceId: true,
            organisationId: true
          }
        },
        externalOrder: {
          select: {
            id: true,
            title: true,
            externalOrderNumber: true,
            organisationId: true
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
        requester: {
          select: {
            id: true,
            organisationId: true
          }
        },
        revisionFiles: true,
        revisionReferenceLinks: true
      }
    });

    if (!revisionRequest) {
      throw new Error('Revision request not found');
    }
    
    if (revisionRequest.converted) {
      throw new Error('Revision already converted');
    }
    
    // Get organisationId from revision request relations
    let organisationId = null;
    if (revisionRequest.order) {
      organisationId = revisionRequest.order.organisationId;
    } else if (revisionRequest.externalOrder) {
      organisationId = revisionRequest.externalOrder.organisationId;
    } else if (revisionRequest.requester) {
      organisationId = revisionRequest.requester.organisationId;
    }
    
    if (!organisationId) {
      throw new Error('Could not determine organisation ID from revision request');
    }
    
    // Determine base data from original order or external order
    let baseTitle = '';
    let baseDescription = revisionRequest.revisionNotes;
    let baseClientId = userId;
    let baseArtistId = null;
    let baseServiceId = revisionRequest.serviceId;
    let baseWorkflowId = additionalData.workflowId || revisionRequest.service?.workflowId;

    console.log('aaaaaaaaaaaaaaaaaaaaaaa', revisionRequest.order)
    
    if (revisionRequest.order) {
      // Revision is from an existing order
      baseTitle = `${revisionRequest.order.title} - Revision ${revisionRequest.nextVersion - 1}`;
      baseDescription = `${revisionRequest.revisionNotes}\n\nOriginal Order: ${revisionRequest.order.title}`;
      baseClientId = revisionRequest.order.clientId;
      baseArtistId = revisionRequest.order.artistId;
      baseServiceId = revisionRequest.order.serviceId || revisionRequest.serviceId;
    } else if (revisionRequest.externalOrder) {
      // Revision is from an external order
      baseTitle = `${revisionRequest.externalOrder.title} - Revision ${revisionRequest.nextVersion - 1}`;
      baseDescription = `${revisionRequest.revisionNotes}\n\nExternal Order: ${revisionRequest.externalOrder.externalOrderNumber}`;
    }
    
    // Create the new order from revision
    const order = await tx.order.create({
      data: {
        title: additionalData.title || baseTitle,
        description: additionalData.description || baseDescription,
        status: 'PENDING',
        clientId: additionalData.clientId || baseClientId,
        artistId: additionalData.artistId || baseArtistId,
        organisationId: organisationId,
        workflowId: baseWorkflowId,
        listId: additionalData.listId,
        serviceId: baseServiceId,
        tag: additionalData.tag || `Revision-${revisionRequest.nextVersion}`,
        scheduledStartTime: additionalData.scheduledStartTime,
        revisionRequestId: revisionRequestId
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
    
    // Find image files from revision request
    const imageFiles = revisionRequest.revisionFiles.filter(file => {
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
    
    // Update revision request status
    await tx.revisionRequest.update({
      where: { id: revisionRequestId },
      data: {
        converted: true,
        convertedOrderId: order.id,
        status: 'COMPLETED',
        completedAt: new Date()
      }
    });
    
    // If the revision was from an order, increment its revision count
    if (revisionRequest.orderId) {
      await tx.order.update({
        where: { id: revisionRequest.orderId },
        data: {
          // You could add a revision counter field to Order model if needed
        }
      });
    }
    
    // If the revision was from an external order, update it
    if (revisionRequest.externalOrderId) {
      await tx.externalOrder.update({
        where: { id: revisionRequest.externalOrderId },
        data: {
          revisionCount: { increment: 1 }
        }
      });
    }
    
    return order;
  });
};

// Receive external revision request from external server
exports.receiveExternalRevision = async (data, externalOrgId) => {
  return await prisma.$transaction(async (tx) => {
    console.log('Processing external revision webhook with data:', {
      externalOrgId,
      hasOrganization: !!data.organization,
      hasRequester: !!data.requester,
      externalOrderId: data.external_order_id
    });

    // 1. Check/Create Organization
    let organisation = await tx.organisation.findFirst({
      where: { 
        OR: [
          { id: externalOrgId.toString() },
          { email: data.organization?.contact_email }
        ].filter(Boolean)
      }
    });

    if (!organisation) {
      console.log('Creating new organization:', data.organization?.name);
      organisation = await tx.organisation.create({
        data: {
          id: externalOrgId.toString(),
          name: data.organization?.name || 'External Organization',
          email: data.organization?.contact_email,
          phone: data.organization?.contact_phone,
          address: data.organization?.address
        }
      });
    } else {
      console.log('Organization already exists:', organisation.name);
    }

    const organisationId = organisation.id;

    // 2. Check/Create Requester User
    let requesterUser = await tx.user.findFirst({
      where: {
        email: data.requester?.email,
        organisationId: organisationId
      }
    });

    if (!requesterUser) {
      console.log('Creating new requester user:', data.requester?.email);
      const bcrypt = require('bcrypt');
      const defaultPassword = await bcrypt.hash('ChangeMe@123', 10);
      
      requesterUser = await tx.user.create({
        data: {
          email: data.requester?.email,
          name: data.requester?.full_name || data.requester?.email.split('@')[0] || 'External User',
          password: defaultPassword,
          role: data.requester?.role === 'client' ? 'CLIENT' : 'ARTIST',
          organisationId: organisationId
        }
      });
    } else {
      console.log('Requester user already exists:', requesterUser.email);
    }

    // 3. Find or Create Service (moved before external order)
    let service = null;
    
    if (data.service && data.service.service_unique_id) {
      service = await tx.service.findUnique({
        where: {
          serviceUniqueId: data.service.service_unique_id
        }
      });

      if (!service) {
        console.log('Service not found, creating new service:', data.service.service_name);
        
        // Create a default workflow for this service
        const workflow = await tx.workflow.create({
          data: {
            name: `${data.service.service_name} Workflow`,
            description: `Default workflow for ${data.service.service_name}`,
            organisationId: organisationId,
            createdById: requesterUser.id,
            isActive: true
          }
        });

        // Create the service linked to the workflow
        service = await tx.service.create({
          data: {
            serviceUniqueId: data.service.service_unique_id,
            serviceName: data.service.service_name,
            workflowId: workflow.id
          }
        });
      } else {
        console.log('Service already exists:', service.serviceName);
      }
    }

    // 4. Find or Create External Order
    let externalOrder = null;
    
    if (data.external_order_id) {
      // Try to find existing external order by external ID
      externalOrder = await tx.externalOrder.findFirst({
        where: {
          externalOrderId: parseInt(data.external_order_id)
        }
      });

      if (!externalOrder) {
        console.log('Creating new external order with ID:', data.external_order_id);
        
        // Create external order if it doesn't exist
        // Note: Using requester data since this is from revision webhook
        // which may not have full order context
        externalOrder = await tx.externalOrder.create({
          data: {
            externalOrderId: parseInt(data.external_order_id),
            externalOrderNumber: `EXT-${data.external_order_id}`,
            title: data.order_title || `External Order ${data.external_order_id}`,
            description: data.order_description || 'Revision request received via webhook',
            originalStatus: 'pending',
            status: 'PENDING_REVIEW',
            organisationId: organisationId,
            serviceId: service?.id,
            revisionCount: 0,
            externalCreatedAt: new Date(),
            clientExternalId: 0, // Placeholder - revision webhook doesn't provide client ID
            clientFullName: data.requester?.full_name || data.requester?.email || 'Unknown',
            clientEmail: data.requester?.email || 'unknown@example.com',
            clientRole: data.requester?.role || 'client'
          }
        });
        
        console.log('Created external order:', externalOrder.title);
      } else {
        console.log('Found existing external order:', externalOrder.title);
      }
    }

    // 5. Create Revision Request
    const revisionRequest = await tx.revisionRequest.create({
      data: {
        externalOrderId: externalOrder?.id,
        serviceId: service?.id,
        requestedBy: requesterUser.id,
        revisionNotes: data.revision_notes || '',
        forVersion: data.for_version || 1,
        nextVersion: data.next_version || (data.for_version ? data.for_version + 1 : 2),
        status: 'PENDING',
        
        revisionReferenceLinks: {
          create: (data.reference_links || []).map(link => ({
            url: link.url,
            description: link.description || ''
          }))
        },
        
        revisionFiles: {
          create: (data.files || []).map(file => ({
            fileName: file.file_name,
            fileType: file.file_type,
            fileSize: file.file_size ? BigInt(file.file_size) : null,
            storageUrl: file.storage_url,
            storageKey: file.storage_key || file.file_name,
            description: file.description || '',
            uploadedBy: requesterUser.id
          }))
        }
      },
      select: {
        id: true,
        orderId: true,
        externalOrderId: true,
        serviceId: true,
        requestedBy: true,
        revisionNotes: true,
        forVersion: true,
        nextVersion: true,
        status: true,
        createdAt: true,
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        externalOrder: {
          select: {
            id: true,
            title: true,
            externalOrderNumber: true,
            organisationId: true
          }
        },
        service: {
          select: {
            id: true,
            serviceUniqueId: true,
            serviceName: true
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
        }
      }
    });
    
    // 6. Update external order revision count
    if (externalOrder) {
      await tx.externalOrder.update({
        where: { id: externalOrder.id },
        data: {
          revisionCount: { increment: 1 }
        }
      });
    }
    
    // 7. Create notifications for all ADMIN users in the organization
    const adminUsers = await tx.user.findMany({
      where: {
        organisationId: organisationId,
        role: 'ADMIN'
      },
      select: {
        id: true
      }
    });
    
    // Create notifications for each admin
    if (adminUsers.length > 0) {
      const notifications = adminUsers.map(admin => ({
        userId: admin.id,
        type: 'EXTERNAL_ORDER_RECEIVED',
        priority: 'MEDIUM',
        title: 'New External Revision Request Received',
        message: `Revision request received from ${revisionRequest.requester.name || revisionRequest.requester.email}${externalOrder ? ` for order "${externalOrder.title}"` : ''}`,
        externalOrderId: externalOrder?.id,
        metadata: {
          revisionRequestId: revisionRequest.id,
          requesterEmail: revisionRequest.requester.email,
          forVersion: revisionRequest.forVersion,
          nextVersion: revisionRequest.nextVersion,
          externalOrderNumber: externalOrder?.externalOrderNumber
        }
      }));
      
      await tx.notification.createMany({
        data: notifications
      });
      
      console.log(`Created ${notifications.length} notifications for admin users`);
    }
    
    console.log('Successfully created revision request:', revisionRequest.id);
    
    return {
      revisionRequest,
      createdOrganisation: !organisation,
      createdRequester: !requesterUser,
      createdService: service && !service.id
    };
  });
};