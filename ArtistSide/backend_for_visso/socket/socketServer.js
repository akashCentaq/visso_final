const { Server } = require("socket.io");
const { createAdapter } = require("@socket.io/redis-adapter");
const { redisPublisher, redisSubscriber } = require("../config/redisConfig");

let io;

const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // Use Redis adapter for horizontal scaling
  io.adapter(createAdapter(redisPublisher, redisSubscriber));

  io.on("connection", (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join user-specific room for targeted notifications
    socket.on("join-user-room", (userId) => {
      socket.join(`user-${userId}`);
      console.log(`👤 User ${userId} joined their room`);
    });

    // Join order-specific room for order updates
    socket.on("join-order-room", (orderId) => {
      socket.join(`order-${orderId}`);
      console.log(`📦 Client joined order room: ${orderId}`);
    });

    // Leave order room
    socket.on("leave-order-room", (orderId) => {
      socket.leave(`order-${orderId}`);
      console.log(`📦 Client left order room: ${orderId}`);
    });

    // Join organization room for organization-wide updates
    socket.on("join-organization-room", (orgId) => {
      socket.join(`organization-${orgId}`);
      console.log(`🏢 Client joined organization room: ${orgId}`);
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });

  console.log("✅ Socket.IO server initialized with Redis adapter");
  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized. Call initializeSocket first.");
  }
  return io;
};

// Helper functions to emit events
const emitToUser = (userId, event, data) => {
  const io = getIO();
  io.to(`user-${userId}`).emit(event, data);
};

const emitToOrder = (orderId, event, data) => {
  const io = getIO();
  io.to(`order-${orderId}`).emit(event, data);
};

const emitToOrganization = (orgId, event, data) => {
  const io = getIO();
  io.to(`organization-${orgId}`).emit(event, data);
};

const emitToAll = (event, data) => {
  const io = getIO();
  io.emit(event, data);
};

module.exports = {
  initializeSocket,
  getIO,
  emitToUser,
  emitToOrder,
  emitToOrganization,
  emitToAll,
};
