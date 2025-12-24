const Redis = require("ioredis");

// Redis client for general operations (caching, pub/sub)
const redisClient = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || "akash12345",
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: 3,
});

redisClient.on("connect", () => {
  console.log("✅ Redis client connected successfully");
});

redisClient.on("error", (err) => {
  console.error("❌ Redis client error:", err);
});

redisClient.on("ready", () => {
  console.log("🚀 Redis client is ready to use");
});

// Publisher client for Socket.IO adapter
const redisPublisher = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || "akash12345",
});

// Subscriber client for Socket.IO adapter
const redisSubscriber = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || "akash12345",
});

redisPublisher.on("connect", () => {
  console.log("✅ Redis publisher connected");
});

redisSubscriber.on("connect", () => {
  console.log("✅ Redis subscriber connected");
});

module.exports = {
  redisClient,
  redisPublisher,
  redisSubscriber,
};
