const service = require("../services/authService");

exports.register = async (req, res) => {
  try {
    const user = await service.register(req.body);
    res.status(201).json({ 
      success: true,
      msg: "User registered successfully", 
      user 
    });
  } catch (err) {
    res.status(400).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        msg: "Email and password are required" 
      });
    }

    const result = await service.login(email, password);
    res.json({ 
      success: true,
      msg: "Login successful", 
      ...result 
    });
  } catch (err) {
    res.status(401).json({ 
      success: false,
      msg: err.message 
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await service.getUserById(req.user.id);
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

exports.verifyToken = async (req, res) => {
  try {
    // If optionalAuth middleware attached user, use that
    if (req.user) {
      return res.json({ 
        success: true,
        valid: true, 
        user: req.user
      });
    }

    const token = req.headers.authorization?.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        valid: false,
        msg: "No token provided" 
      });
    }

    const decoded = service.verifyToken(token);
    const user = await service.getUserById(decoded.id || decoded.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        valid: false,
        msg: "User not found" 
      });
    }

    res.json({ 
      success: true,
      valid: true, 
      user 
    });
  } catch (err) {
    res.status(401).json({ 
      success: false,
      valid: false, 
      msg: err.message 
    });
  }
};