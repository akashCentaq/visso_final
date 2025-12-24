const service = require("../services/coverImageService");
const uploadService = require("../services/uploadService");

exports.getCoverImage = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const coverImage = await service.getCoverImage(orderId);
    
    if (!coverImage) {
      return res.status(404).json({
        success: false,
        msg: 'Cover image not found for this order'
      });
    }
    
    res.json({
      success: true,
      coverImage
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.addCoverImage = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { imageUrl, imageName, fileSize, mimeType } = req.body;
    
    if (!imageUrl || !imageName) {
      return res.status(400).json({
        success: false,
        msg: 'imageUrl and imageName are required'
      });
    }
    
    // Check if order exists and user has access
    const order = await service.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'Order not found'
      });
    }
    
    // Check access permissions
    if (req.user.role !== "SUPER_ADMIN" && req.user.role !== "ADMIN") {
      if (req.user.role === "CLIENT" && order.clientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
      if (req.user.role === "ARTIST" && order.artistId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
    }
    
    const coverImage = await service.addCoverImage(orderId, {
      imageUrl,
      imageName,
      fileSize: fileSize ? BigInt(fileSize) : null,
      mimeType
    });
    
    res.status(201).json({
      success: true,
      msg: 'Cover image added successfully',
      coverImage
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Upload and add cover image (combined endpoint)
 */
exports.uploadAndAddCoverImage = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        msg: 'No image file uploaded'
      });
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        msg: 'Invalid file type. Only JPEG, PNG, GIF, WEBP, and SVG images are allowed'
      });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        msg: 'Image size exceeds maximum limit of 5MB'
      });
    }

    // Check if order exists and user has access
    const order = await service.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'Order not found'
      });
    }
    
    // Check access permissions
    if (req.user.role !== "SUPER_ADMIN" && req.user.role !== "ADMIN") {
      if (req.user.role === "CLIENT" && order.clientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
      if (req.user.role === "ARTIST" && order.artistId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
    }

    // Upload to Digital Ocean Spaces
    const uploadResult = await uploadService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      `orders/${orderId}/cover`
    );

    // Add to database
    const coverImage = await service.addCoverImage(orderId, {
      imageUrl: uploadResult.imageUrl,
      imageName: uploadResult.imageName,
      fileSize: BigInt(uploadResult.fileSize),
      mimeType: uploadResult.mimeType
    });

    res.status(201).json({
      success: true,
      msg: 'Cover image uploaded and added successfully',
      coverImage
    });
  } catch (err) {
    console.error('Error uploading and adding cover image:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.updateCoverImage = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { imageUrl, imageName, fileSize, mimeType } = req.body;
    
    if (!imageUrl || !imageName) {
      return res.status(400).json({
        success: false,
        msg: 'imageUrl and imageName are required'
      });
    }
    
    // Check if order exists and user has access
    const order = await service.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'Order not found'
      });
    }
    
    // Check access permissions
    if (req.user.role !== "SUPER_ADMIN" && req.user.role !== "ADMIN") {
      if (req.user.role === "CLIENT" && order.clientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
      if (req.user.role === "ARTIST" && order.artistId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
    }
    
    const coverImage = await service.updateCoverImage(orderId, {
      imageUrl,
      imageName,
      fileSize: fileSize ? BigInt(fileSize) : null,
      mimeType
    });
    
    res.json({
      success: true,
      msg: 'Cover image updated successfully',
      coverImage
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

/**
 * Upload and update cover image (combined endpoint)
 */
exports.uploadAndUpdateCoverImage = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        msg: 'No image file uploaded'
      });
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        msg: 'Invalid file type. Only JPEG, PNG, GIF, WEBP, and SVG images are allowed'
      });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        msg: 'Image size exceeds maximum limit of 5MB'
      });
    }

    // Check if order exists and user has access
    const order = await service.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'Order not found'
      });
    }
    
    // Check access permissions
    if (req.user.role !== "SUPER_ADMIN" && req.user.role !== "ADMIN") {
      if (req.user.role === "CLIENT" && order.clientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
      if (req.user.role === "ARTIST" && order.artistId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
    }

    // Get existing cover image to delete old file
    const existingCoverImage = await service.getCoverImage(orderId);

    // Upload new image to Digital Ocean Spaces
    const uploadResult = await uploadService.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      `orders/${orderId}/cover`
    );

    // Update database
    const coverImage = await service.updateCoverImage(orderId, {
      imageUrl: uploadResult.imageUrl,
      imageName: uploadResult.imageName,
      fileSize: BigInt(uploadResult.fileSize),
      mimeType: uploadResult.mimeType
    });

    // Delete old image from storage (optional, but recommended)
    if (existingCoverImage && existingCoverImage.imageUrl) {
      try {
        await uploadService.deleteFile(existingCoverImage.imageUrl);
      } catch (deleteErr) {
        console.error('Failed to delete old cover image from storage:', deleteErr);
        // Don't fail the request if deletion fails
      }
    }

    res.json({
      success: true,
      msg: 'Cover image uploaded and updated successfully',
      coverImage
    });
  } catch (err) {
    console.error('Error uploading and updating cover image:', err);
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};

exports.deleteCoverImage = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Check if order exists and user has access
    const order = await service.getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        msg: 'Order not found'
      });
    }
    
    // Check access permissions
    if (req.user.role !== "SUPER_ADMIN" && req.user.role !== "ADMIN") {
      if (req.user.role === "CLIENT" && order.clientId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
      if (req.user.role === "ARTIST" && order.artistId !== req.user.id) {
        return res.status(403).json({
          success: false,
          msg: 'Access denied'
        });
      }
    }

    // Get cover image before deleting to get the URL
    const coverImage = await service.getCoverImage(orderId);
    
    // Delete from database
    await service.deleteCoverImage(orderId);

    // Delete from Digital Ocean Spaces
    if (coverImage && coverImage.imageUrl) {
      try {
        await uploadService.deleteFile(coverImage.imageUrl);
      } catch (deleteErr) {
        console.error('Failed to delete cover image from storage:', deleteErr);
        // Don't fail the request if storage deletion fails
      }
    }
    
    res.json({
      success: true,
      msg: 'Cover image deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: err.message
    });
  }
};