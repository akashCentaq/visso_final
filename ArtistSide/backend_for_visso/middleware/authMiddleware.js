const jwt = require("jsonwebtoken");
const { PrismaClient } = require("../generated/prisma");

const prisma = new PrismaClient();

/**
 * Enhanced Authentication Middleware
 * Verifies JWT token and loads user data with organization
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ 
        success: false,
        msg: "No token provided. Authorization header must be in format: Bearer <token>" 
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === "TokenExpiredError") {
        return res.status(401).json({ 
          success: false,
          msg: "Token has expired. Please login again." 
        });
      }
      if (jwtError.name === "JsonWebTokenError") {
        return res.status(401).json({ 
          success: false,
          msg: "Invalid token signature." 
        });
      }
      throw jwtError;
    }

    // Fetch user from database with organization
    const userId = decoded.userId || decoded.id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        msg: "Invalid token payload." 
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        organisation: true
      }
    });

    // Check if user exists
    if (!user) {
      return res.status(401).json({ 
        success: false,
        msg: "User not found. Token may be invalid." 
      });
    }

    // Check if organization exists
    if (!user.organisation) {
      return res.status(403).json({ 
        success: false,
        msg: "User organization not found. Contact administrator." 
      });
    }

    // Attach user data to request object
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organisationId: user.organisationId,
      organisation: user.organisation
    };

    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(500).json({ 
      success: false,
      msg: "Authentication failed. Please try again." 
    });
  }
};

/**
 * Role-Based Access Control Middleware
 * Restricts access based on user roles
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        msg: "Authentication required." 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false,
        msg: `Access denied. Required role(s): ${allowedRoles.join(", ")}. Your role: ${req.user.role}` 
      });
    }

    next();
  };
};

/**
 * Super Admin Only Middleware
 */
const requireSuperAdmin = requireRole("SUPER_ADMIN");

/**
 * Admin or Super Admin Middleware
 */
const requireAdmin = requireRole("SUPER_ADMIN", "ADMIN");

/**
 * Artist Only Middleware
 */
const requireArtist = requireRole("ARTIST");

/**
 * Client Only Middleware
 */
const requireClient = requireRole("CLIENT");

/**
 * Organization Ownership Verification Middleware
 * ONLY applies to CLIENTS - Admins and Artists can access any organization
 */
const verifyOrganisation = (resourceIdParam = "id", resourceModel) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          success: false,
          msg: "Authentication required." 
        });
      }

      const resourceId = req.params[resourceIdParam] || req.body[resourceIdParam];

      if (!resourceId) {
        return res.status(400).json({ 
          success: false,
          msg: `Resource ID parameter '${resourceIdParam}' is required.` 
        });
      }

      // Find the resource
      const resource = await prisma[resourceModel].findUnique({
        where: { id: resourceId }
      });

      if (!resource) {
        return res.status(404).json({ 
          success: false,
          msg: `${resourceModel} not found.` 
        });
      }

      // Super admins, admins, and artists can access all organizations
      if (['SUPER_ADMIN', 'ADMIN', 'ARTIST'].includes(req.user.role)) {
        req.resource = resource;
        return next();
      }

      // Only clients are restricted by organization
      if (req.user.role === 'CLIENT' && resource.organisationId !== req.user.organisationId) {
        return res.status(403).json({ 
          success: false,
          msg: "Access denied. This resource belongs to a different organization." 
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error("Organization Verification Error:", error);
      return res.status(500).json({ 
        success: false,
        msg: "Failed to verify organization ownership." 
      });
    }
  };
};

/**
 * Order Ownership Verification Middleware
 * Verifies user has permission to access an order
 * - Super Admins, Admins, and Artists: can access ALL orders (no org restriction)
 * - Clients: can only access their own orders within their organization
 */
const verifyOrderAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        msg: "Authentication required." 
      });
    }

    const orderId = req.params.orderId || req.params.id || req.body.orderId;

    if (!orderId) {
      return res.status(400).json({ 
        success: false,
        msg: "Order ID is required." 
      });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        client: true,
        artist: true
      }
    });

    if (!order) {
      return res.status(404).json({ 
        success: false,
        msg: "Order not found." 
      });
    }

    // Super admins, admins, and artists can access ALL orders from ANY organization
    if (['SUPER_ADMIN', 'ADMIN', 'ARTIST'].includes(req.user.role)) {
      req.order = order;
      return next();
    }

    // Clients can only access their own orders within their organization
    if (req.user.role === "CLIENT") {
      if (order.clientId !== req.user.id) {
        return res.status(403).json({ 
          success: false,
          msg: "Access denied. You can only access your own orders." 
        });
      }
      
      if (order.organisationId !== req.user.organisationId) {
        return res.status(403).json({ 
          success: false,
          msg: "Access denied. This order belongs to a different organization." 
        });
      }
    }

    req.order = order;
    next();
  } catch (error) {
    console.error("Order Access Verification Error:", error);
    return res.status(500).json({ 
      success: false,
      msg: "Failed to verify order access." 
    });
  }
};

/**
 * List Ownership Verification Middleware
 * - Super Admins, Admins, Artists: can access ALL lists
 * - Clients: can only access their own lists within their organization
 */
const verifyListAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        msg: "Authentication required." 
      });
    }

    const listId = req.params.listId || req.params.id || req.body.listId;

    if (!listId) {
      return res.status(400).json({ 
        success: false,
        msg: "List ID is required." 
      });
    }

    const list = await prisma.list.findUnique({
      where: { id: listId }
    });

    if (!list) {
      return res.status(404).json({ 
        success: false,
        msg: "List not found." 
      });
    }

    // Super admins, admins, and artists can access ALL lists
    if (['SUPER_ADMIN', 'ADMIN', 'ARTIST'].includes(req.user.role)) {
      req.list = list;
      return next();
    }

    // Clients can only access their own lists within their organization
    if (req.user.role === 'CLIENT') {
      if (list.userId !== req.user.id) {
        return res.status(403).json({ 
          success: false,
          msg: "Access denied. You can only access your own lists." 
        });
      }
      
      if (list.organisationId !== req.user.organisationId) {
        return res.status(403).json({ 
          success: false,
          msg: "Access denied. This list belongs to a different organization." 
        });
      }
    }

    req.list = list;
    next();
  } catch (error) {
    console.error("List Access Verification Error:", error);
    return res.status(500).json({ 
      success: false,
      msg: "Failed to verify list access." 
    });
  }
};

/**
 * Workflow Access Verification Middleware
 * - Super Admins, Admins, Artists: can access ALL workflows
 * - Clients: can access workflows within their organization
 */
const verifyWorkflowAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        msg: "Authentication required." 
      });
    }

    const workflowId = req.params.workflowId || req.params.id || req.body.workflowId;

    if (!workflowId) {
      return res.status(400).json({ 
        success: false,
        msg: "Workflow ID is required." 
      });
    }

    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      include: {
        createdBy: true
      }
    });

    if (!workflow) {
      return res.status(404).json({ 
        success: false,
        msg: "Workflow not found." 
      });
    }

    // Super admins, admins, and artists can access ALL workflows
    if (['SUPER_ADMIN', 'ADMIN', 'ARTIST'].includes(req.user.role)) {
      req.workflow = workflow;
      return next();
    }

    // Clients can access workflows within their organization
    if (req.user.role === 'CLIENT' && workflow.organisationId !== req.user.organisationId) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. This workflow belongs to a different organization." 
      });
    }

    req.workflow = workflow;
    next();
  } catch (error) {
    console.error("Workflow Access Verification Error:", error);
    return res.status(500).json({ 
      success: false,
      msg: "Failed to verify workflow access." 
    });
  }
};

/**
 * Stage Access Verification Middleware
 * - Super Admins, Admins, Artists: can access ALL stages
 * - Clients: can access stages within their organization
 */
const verifyStageAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        msg: "Authentication required." 
      });
    }

    const stageId = req.params.stageId || req.params.id || req.body.stageId;

    if (!stageId) {
      return res.status(400).json({ 
        success: false,
        msg: "Stage ID is required." 
      });
    }

    const stage = await prisma.stage.findUnique({
      where: { id: stageId }
    });

    if (!stage) {
      return res.status(404).json({ 
        success: false,
        msg: "Stage not found." 
      });
    }

    // Super admins, admins, and artists can access ALL stages
    if (['SUPER_ADMIN', 'ADMIN', 'ARTIST'].includes(req.user.role)) {
      req.stage = stage;
      return next();
    }

    // Clients can access stages within their organization
    if (req.user.role === 'CLIENT' && stage.organisationId !== req.user.organisationId) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. This stage belongs to a different organization." 
      });
    }

    req.stage = stage;
    next();
  } catch (error) {
    console.error("Stage Access Verification Error:", error);
    return res.status(500).json({ 
      success: false,
      msg: "Failed to verify stage access." 
    });
  }
};

/**
 * Rate Limiting Middleware (Basic Implementation)
 * Prevents abuse by limiting requests per user
 */
const requestTracker = new Map();

const rateLimit = (maxRequests = 100, windowMs = 60000) => {
  return (req, res, next) => {
    if (!req.user) {
      return next();
    }

    const userId = req.user.id;
    const now = Date.now();
    
    if (!requestTracker.has(userId)) {
      requestTracker.set(userId, []);
    }

    const userRequests = requestTracker.get(userId);
    
    // Remove old requests outside the time window
    const recentRequests = userRequests.filter(timestamp => now - timestamp < windowMs);
    
    if (recentRequests.length >= maxRequests) {
      return res.status(429).json({ 
        success: false,
        msg: `Rate limit exceeded. Maximum ${maxRequests} requests per ${windowMs / 1000} seconds.`,
        retryAfter: Math.ceil((recentRequests[0] + windowMs - now) / 1000)
      });
    }

    recentRequests.push(now);
    requestTracker.set(userId, recentRequests);
    
    next();
  };
};

/**
 * Input Sanitization Middleware
 * Prevents XSS and injection attacks
 */
const sanitizeInput = (req, res, next) => {
  const sanitizeValue = (value) => {
    if (typeof value === 'string') {
      // Remove potentially dangerous characters
      return value
        .replace(/[<>]/g, '') // Remove < and >
        .trim();
    }
    return value;
  };

  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) {
      return sanitizeValue(obj);
    }

    const sanitized = Array.isArray(obj) ? [] : {};
    
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
    }
    
    return sanitized;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

/**
 * Optional Authentication Middleware
 * Attaches user if token is present, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const userId = decoded.userId || decoded.id;
      
      if (userId) {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            organisation: true
          }
        });

        if (user && user.organisation) {
          req.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            organisationId: user.organisationId,
            organisation: user.organisation
          };
        }
      }
    } catch (jwtError) {
      // Token invalid or expired, continue without user
    }

    next();
  } catch (error) {
    console.error("Optional Auth Error:", error);
    next();
  }
};

/**
 * API Key Authentication Middleware
 * Verifies API key from external servers
 */
const apiKeyAuth = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        msg: "API key is required. Please provide 'x-api-key' header."
      });
    }

    // Verify API key against environment variable
    const validApiKey = process.env.EXTERNAL_API_KEY;
    
    if (!validApiKey) {
      console.error("EXTERNAL_API_KEY not configured in environment");
      return res.status(500).json({
        success: false,
        msg: "API key authentication not configured"
      });
    }

    if (apiKey !== validApiKey) {
      return res.status(401).json({
        success: false,
        msg: "Invalid API key"
      });
    }

    next();
  } catch (error) {
    console.error("API Key Auth Error:", error);
    return res.status(500).json({
      success: false,
      msg: "Authentication failed"
    });
  }
};

module.exports = {
  authMiddleware,
  requireRole,
  requireSuperAdmin,
  requireAdmin,
  requireArtist,
  requireClient,
  verifyOrganisation,
  verifyOrderAccess,
  verifyListAccess,
  verifyWorkflowAccess,
  rateLimit,
  sanitizeInput,
  optionalAuth,
  verifyStageAccess,
  apiKeyAuth
};