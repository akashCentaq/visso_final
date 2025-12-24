const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/listController");
const {
  authMiddleware,
  requireAdmin,
  verifyListAccess,
  sanitizeInput,
  rateLimit
} = require("../middleware/authMiddleware");

// Get all lists (authenticated users, organization-scoped)
router.get("/", 
  authMiddleware,
  ctrl.getLists
);

// Get a list by ID (user must own the list or be admin)
router.get("/:id", 
  authMiddleware,
  verifyListAccess,
  ctrl.getList
);

// Get lists by user ID (admin can view all, users can view their own)
router.get("/user/:userId", 
  authMiddleware,
  ctrl.getUserLists
);

// Create a new list
router.post("/", 
  authMiddleware,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.createList
);

// Update a list (user must own the list or be admin)
router.put("/:id", 
  authMiddleware,
  verifyListAccess,
  sanitizeInput,
  rateLimit(100, 60000),
  ctrl.updateList
);

// Delete a list (user must own the list or be admin)
router.delete("/:id", 
  authMiddleware,
  verifyListAccess,
  rateLimit(50, 60000),
  ctrl.deleteList
);

module.exports = router;