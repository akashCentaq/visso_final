const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/authController");
const {
  authMiddleware,
  sanitizeInput,
  rateLimit,
  optionalAuth
} = require("../middleware/authMiddleware");

// Register a new user
router.post("/register", 
  sanitizeInput,
  rateLimit(5, 3600000), // 5 requests per hour
  ctrl.register
);

// Login
router.post("/login", 
  sanitizeInput,
  rateLimit(10, 900000), // 10 requests per 15 minutes
  ctrl.login
);

// Get current user profile (protected)
router.get("/profile", 
  authMiddleware, 
  ctrl.getProfile
);

// Verify token
router.get("/verify", 
  optionalAuth,
  ctrl.verifyToken
);

module.exports = router;