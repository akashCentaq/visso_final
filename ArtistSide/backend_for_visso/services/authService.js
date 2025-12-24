const prisma = require("../prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (data) => {
  const { email, password, name, role, organisationId } = data;

  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new Error("Email already exists");
  }

  if (!organisationId) {
    throw new Error("Organisation ID is required");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      role: role || "CLIENT",
      organisationId
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  return user;
};

exports.login = async (email, password) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role,
      organisationId: user.organisationId
    },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organisationId: user.organisationId,
      organisation: user.organisation
    }
  };
};

exports.verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    throw new Error("Invalid token");
  }
};

exports.getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  return user;
};