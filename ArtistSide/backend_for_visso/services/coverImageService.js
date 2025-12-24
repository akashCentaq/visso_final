const prisma = require("../prisma");

exports.getCoverImage = async (orderId) => {
  const coverImage = await prisma.orderCoverImage.findUnique({
    where: { orderId },
    select: {
      id: true,
      orderId: true,
      imageUrl: true,
      imageName: true,
      fileSize: true,
      mimeType: true,
      createdAt: true,
      updatedAt: true
    }
  });
  
  return coverImage;
};

exports.addCoverImage = async (orderId, data) => {
  // Check if cover image already exists for this order
  const existing = await prisma.orderCoverImage.findUnique({
    where: { orderId }
  });
  
  if (existing) {
    throw new Error('Cover image already exists for this order. Use update instead.');
  }
  
  const coverImage = await prisma.orderCoverImage.create({
    data: {
      orderId,
      imageUrl: data.imageUrl,
      imageName: data.imageName,
      fileSize: data.fileSize,
      mimeType: data.mimeType
    },
    select: {
      id: true,
      orderId: true,
      imageUrl: true,
      imageName: true,
      fileSize: true,
      mimeType: true,
      createdAt: true,
      updatedAt: true
    }
  });
  
  return coverImage;
};

exports.updateCoverImage = async (orderId, data) => {
  // Check if cover image exists
  const existing = await prisma.orderCoverImage.findUnique({
    where: { orderId }
  });
  
  if (!existing) {
    throw new Error('Cover image not found for this order. Use add instead.');
  }
  
  const coverImage = await prisma.orderCoverImage.update({
    where: { orderId },
    data: {
      imageUrl: data.imageUrl,
      imageName: data.imageName,
      fileSize: data.fileSize,
      mimeType: data.mimeType
    },
    select: {
      id: true,
      orderId: true,
      imageUrl: true,
      imageName: true,
      fileSize: true,
      mimeType: true,
      createdAt: true,
      updatedAt: true
    }
  });
  
  return coverImage;
};

exports.deleteCoverImage = async (orderId) => {
  // Check if cover image exists
  const existing = await prisma.orderCoverImage.findUnique({
    where: { orderId }
  });
  
  if (!existing) {
    throw new Error('Cover image not found for this order');
  }
  
  await prisma.orderCoverImage.delete({
    where: { orderId }
  });
  
  return true;
};

exports.getOrderById = async (orderId) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      clientId: true,
      artistId: true,
      organisationId: true
    }
  });
  
  return order;
};