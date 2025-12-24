const prisma = require("../prisma");

// Service to fetch all users
exports.getAll = () => prisma.user.findMany({
  select: {
    id: true,
    email: true,
    name: true,
    role: true,
    organisationId: true,
    createdAt: true,
    updatedAt: true,
    organisation: {
      select: {
        id: true,
        name: true,
        email: true
      }
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
});

// Service to fetch users by organisation
exports.getByOrganisation = async (organisationId) => {
  const users = await prisma.user.findMany({
    where: {
      organisationId: organisationId
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return users;
};

// Service to fetch a single user by ID
exports.getById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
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

// Service to get users with stats
exports.getAllWithStats = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      _count: {
        select: {
          clientOrders: true,
          artistOrders: true,
          lists: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return users;
};

// Service to get users with stats by organisation
exports.getByOrganisationWithStats = async (organisationId) => {
  const users = await prisma.user.findMany({
    where: {
      organisationId: organisationId
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      _count: {
        select: {
          clientOrders: true,
          artistOrders: true,
          lists: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return users;
};

// Service to update a user by ID
exports.updateById = async (id, updateData) => {
  const updatedUser = await prisma.user.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true,
      createdAt: true,
      updatedAt: true,
      organisation: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });
  
  return updatedUser;
};

// Service to delete a user by ID
exports.deleteById = async (id) => {
  const deletedUser = await prisma.user.delete({
    where: { 
      id: id
    }
  });
  
  return deletedUser;
};

// Service to find user by email (for validation)
exports.findByEmail = async (email, excludeId = null) => {
  const where = {
    email: email
  };

  // Exclude current user from check
  if (excludeId) {
    where.id = {
      not: excludeId
    };
  }

  const user = await prisma.user.findUnique({
    where: {
      email: email
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organisationId: true
    }
  });
  
  return user;
};