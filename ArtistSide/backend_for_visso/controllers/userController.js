const service = require("../services/userService");
const { emitUserUpdated } = require("../utils/socketEmitters");

// Get all users (organization-scoped for admins)
exports.getUsers = async (req, res) => {
  try {
    // Super admins see all users, admins see only their organization
    const users = req.user.role === "SUPER_ADMIN" 
      ? await service.getAll()
      : await service.getByOrganisation(req.user.organisationId);
    
    res.json({
      success: true,
      users
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get a single user by ID
exports.getUser = async (req, res) => {
  try {
    // Resource already verified by middleware, available in req.resource
    const user = req.resource || await service.getById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        msg: "User not found" 
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Get all users with stats (organization-scoped)
exports.getUsersWithStats = async (req, res) => {
  try {
    // Super admins see all, admins see only their organization
    const users = req.user.role === "SUPER_ADMIN"
      ? await service.getAllWithStats()
      : await service.getByOrganisationWithStats(req.user.organisationId);
    
    res.json({
      success: true,
      users
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Update a user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Resource already verified by middleware
    const existingUser = req.resource || await service.getById(id);
    
    if (!existingUser) {
      return res.status(404).json({ 
        success: false,
        msg: "User not found" 
      });
    }

    // Prevent role escalation - only super admins can create/modify super admins
    if (updateData.role === "SUPER_ADMIN" && req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ 
        success: false,
        msg: "Only super admins can assign super admin role" 
      });
    }

    // Prevent admins from modifying other admins or super admins
    if (req.user.role === "ADMIN" && 
        (existingUser.role === "ADMIN" || existingUser.role === "SUPER_ADMIN") &&
        existingUser.id !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Admins cannot modify other admin accounts" 
      });
    }

    // Remove sensitive fields from update data
    delete updateData.password;
    delete updateData.organisationId; // Prevent organization transfer

    // Check if email already exists (excluding current user)
    if (updateData.email) {
      const conflictUser = await service.findByEmail(updateData.email, id);
      if (conflictUser && conflictUser.id !== id) {
        return res.status(400).json({ 
          success: false,
          msg: "Email already exists" 
        });
      }
    }

    const updatedUser = await service.updateById(id, updateData);
    
    // Emit real-time event
    emitUserUpdated(updatedUser);
    
    res.json({ 
      success: true,
      msg: "User updated successfully", 
      user: updatedUser 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

// Delete a user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate that user exists
    const existingUser = await service.getById(id);
    if (!existingUser) {
      return res.status(404).json({ 
        success: false,
        msg: "User not found" 
      });
    }

    // Prevent deletion of the currently authenticated user
    if (req.user.id === id) {
      return res.status(400).json({ 
        success: false,
        msg: "Cannot delete your own account" 
      });
    }

    // Only super admins can delete super admins or admins
    if ((existingUser.role === "SUPER_ADMIN" || existingUser.role === "ADMIN") && 
        req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ 
        success: false,
        msg: "Only super admins can delete admin accounts" 
      });
    }

    await service.deleteById(id);
    res.json({ 
      success: true,
      msg: "User deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};