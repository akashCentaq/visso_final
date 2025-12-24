const prisma = require("../prisma");

exports.getAll = () => prisma.list.findMany({
  select: {
    id: true,
    name: true,
    userId: true,
    organisationId: true,
    createdAt: true,
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    },
    organisation: {
      select: {
        id: true,
        name: true
      }
    },
    _count: {
      select: {
        orders: true
      }
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
});

exports.getByOrganisation = async (organisationId) => {
  const lists = await prisma.list.findMany({
    where: {
      organisationId: organisationId
    },
    select: {
      id: true,
      name: true,
      userId: true,
      organisationId: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      _count: {
        select: {
          orders: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return lists;
};

exports.getById = async (id) => {
  const list = await prisma.list.findUnique({
    where: { 
      id: id
    },
    select: {
      id: true,
      name: true,
      userId: true,
      organisationId: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      },
      orders: {
        include: {
          client: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          artist: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }
    }
  });
  
  return list;
};

exports.create = async (data) => {
  const newList = await prisma.list.create({
    data: data,
    select: {
      id: true,
      name: true,
      userId: true,
      organisationId: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  return newList;
};

exports.updateById = async (id, updateData) => {
  const updatedList = await prisma.list.update({
    where: { 
      id: id
    },
    data: updateData,
    select: {
      id: true,
      name: true,
      userId: true,
      organisationId: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      organisation: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
  
  return updatedList;
};

exports.deleteById = async (id) => {
  const deletedList = await prisma.list.delete({
    where: { 
      id: id
    }
  });
  
  return deletedList;
};

exports.getByUserId = async (userId) => {
  const lists = await prisma.list.findMany({
    where: {
      userId: userId
    },
    select: {
      id: true,
      name: true,
      userId: true,
      organisationId: true,
      createdAt: true,
      orders: {
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          tag: true,
          startTime: true,
          endTime: true,
          scheduledStartTime: true,
          scheduledEndTime: true,
          scheduled: true,
          inList: true,
          listId: true,
          client: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          artist: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      },
      _count: {
        select: {
          orders: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  
  return lists;
};

// Helper method to get user by ID
exports.getUserById = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      organisationId: true,
      role: true
    }
  });
  
  return user;
};