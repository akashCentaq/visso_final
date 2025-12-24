const service = require("../services/listService");

exports.getLists = async (req, res) => {
  try {
    let lists;
    
    // Super admins see all lists
    if (req.user.role === "SUPER_ADMIN") {
      lists = await service.getAll();
    } 
    // Admins see all lists in their organization
    else if (req.user.role === "ADMIN") {
      lists = await service.getByOrganisation(req.user.organisationId);
    } 
    // Regular users see only their own lists
    else {
      lists = await service.getByUserId(req.user.id);
    }
    
    res.json({
      success: true,
      lists
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getList = async (req, res) => {
  try {
    // List already verified by middleware, available in req.list
    const list = req.list || await service.getById(req.params.id);
    
    if (!list) {
      return res.status(404).json({ 
        success: false,
        msg: "List not found" 
      });
    }
    
    res.json({
      success: true,
      list
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getUserLists = async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    
    // Users can only view their own lists unless they're admin
    if (req.user.role !== "ADMIN" && 
        req.user.role !== "SUPER_ADMIN" && 
        targetUserId !== req.user.id) {
      return res.status(403).json({ 
        success: false,
        msg: "Access denied. You can only view your own lists." 
      });
    }
    
    const lists = await service.getByUserId(targetUserId);
    res.json({
      success: true,
      lists
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.createList = async (req, res) => {
  try {
    // Automatically set userId and organisationId from authenticated user
    const listData = {
      ...req.body,
      userId: req.user.id,
      organisationId: req.user.organisationId
    };
    
    // Validate required fields
    if (!listData.name) {
      return res.status(400).json({ 
        success: false,
        msg: "List name is required" 
      });
    }
    
    const newList = await service.create(listData);
    res.status(201).json({ 
      success: true,
      msg: "List created successfully", 
      list: newList 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.updateList = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // List already verified by middleware
    const existingList = req.list || await service.getById(id);
    
    if (!existingList) {
      return res.status(404).json({ 
        success: false,
        msg: "List not found" 
      });
    }

    // Prevent changing userId and organisationId
    delete updateData.userId;
    delete updateData.organisationId;

    const updatedList = await service.updateById(id, updateData);
    res.json({ 
      success: true,
      msg: "List updated successfully", 
      list: updatedList 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.deleteList = async (req, res) => {
  try {
    const { id } = req.params;

    // List already verified by middleware
    const existingList = req.list || await service.getById(id);
    
    if (!existingList) {
      return res.status(404).json({ 
        success: false,
        msg: "List not found" 
      });
    }

    await service.deleteById(id);
    res.json({ 
      success: true,
      msg: "List deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      msg: err.message 
    });
  }
};