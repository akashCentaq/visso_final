const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/userController");
const {
  authMiddleware,
  requireAdmin,
  requireSuperAdmin,
  verifyOrganisation,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all users (admin only, organization-scoped)
router.get("/", 
  authMiddleware,
  ctrl.getUsers
);

// Get all users with statistics (admin only)
router.get("/stats", 
  authMiddleware,
  requireAdmin,
  ctrl.getUsersWithStats
);

// Get a user by ID (admin, same organization)
router.get("/:id", 
  authMiddleware,
  requireAdmin,
  verifyOrganisation('id', 'user'),
  ctrl.getUser
);

// Update a user (admin, same organization)
router.put("/:id", 
  authMiddleware,
  requireAdmin,
  verifyOrganisation('id', 'user'),
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateUser
);

// Delete a user (super admin only)
router.delete("/:id", 
  authMiddleware,
  requireSuperAdmin,
  rateLimit(50, 60000),
  ctrl.deleteUser
);

module.exports = router;