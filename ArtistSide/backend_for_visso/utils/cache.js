const { redisClient } = require("../config/redisConfig");

/**
 * Redis Cache Helper Utilities
 * 
 * Use these functions to cache frequently accessed data and reduce database queries
 */

/**
 * Get data from cache or fetch from database
 * @param {string} key - Cache key
 * @param {Function} fetchFunction - Function to fetch data if not in cache
 * @param {number} ttl - Time to live in seconds (default: 300 = 5 minutes)
 * @returns {Promise<any>} - Cached or fetched data
 */
const getOrSet = async (key, fetchFunction, ttl = 300) => {
  try {
    // Try to get from cache
    const cached = await redisClient.get(key);
    
    if (cached) {
      console.log(`✅ Cache HIT for key: ${key}`);
      return JSON.parse(cached);
    }
    
    console.log(`❌ Cache MISS for key: ${key}`);
    
    // Fetch from database
    const data = await fetchFunction();
    
    // Store in cache
    if (data) {
      await redisClient.setex(key, ttl, JSON.stringify(data));
      console.log(`💾 Cached data for key: ${key} (TTL: ${ttl}s)`);
    }
    
    return data;
  } catch (error) {
    console.error("Redis cache error:", error);
    // Fallback to direct fetch if Redis fails
    return await fetchFunction();
  }
};

/**
 * Set data in cache
 * @param {string} key - Cache key
 * @param {any} value - Data to cache
 * @param {number} ttl - Time to live in seconds (default: 300 = 5 minutes)
 */
const set = async (key, value, ttl = 300) => {
  try {
    await redisClient.setex(key, ttl, JSON.stringify(value));
    console.log(`💾 Cached: ${key} (TTL: ${ttl}s)`);
  } catch (error) {
    console.error("Redis set error:", error);
  }
};

/**
 * Get data from cache
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} - Cached data or null
 */
const get = async (key) => {
  try {
    const cached = await redisClient.get(key);
    if (cached) {
      console.log(`✅ Cache HIT: ${key}`);
      return JSON.parse(cached);
    }
    console.log(`❌ Cache MISS: ${key}`);
    return null;
  } catch (error) {
    console.error("Redis get error:", error);
    return null;
  }
};

/**
 * Delete data from cache
 * @param {string} key - Cache key or pattern
 */
const del = async (key) => {
  try {
    await redisClient.del(key);
    console.log(`🗑️  Deleted cache: ${key}`);
  } catch (error) {
    console.error("Redis delete error:", error);
  }
};

/**
 * Delete multiple keys by pattern
 * @param {string} pattern - Pattern to match (e.g., "order:*")
 */
const delPattern = async (pattern) => {
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
      console.log(`🗑️  Deleted ${keys.length} keys matching: ${pattern}`);
    }
  } catch (error) {
    console.error("Redis delete pattern error:", error);
  }
};

/**
 * Invalidate cache for a specific order
 * @param {string} orderId - Order ID
 */
const invalidateOrder = async (orderId) => {
  await delPattern(`order:${orderId}*`);
  await delPattern(`orders:*`); // Invalidate all order lists
};

/**
 * Invalidate cache for a specific user
 * @param {string} userId - User ID
 */
const invalidateUser = async (userId) => {
  await delPattern(`user:${userId}*`);
  await delPattern(`orders:user:${userId}*`);
};

/**
 * Cache keys generator
 */
const cacheKeys = {
  order: (orderId) => `order:${orderId}`,
  orders: (userId) => `orders:user:${userId}`,
  allOrders: () => `orders:all`,
  user: (userId) => `user:${userId}`,
  workflow: (workflowId) => `workflow:${workflowId}`,
  revision: (revisionId) => `revision:${revisionId}`,
  revisions: (orderId) => `revisions:order:${orderId}`,
  stageLogs: (orderId) => `stage-logs:order:${orderId}`,
};

/**
 * Example usage in a controller:
 * 
 * exports.getOrder = async (req, res) => {
 *   try {
 *     const { id } = req.params;
 *     
 *     const order = await cache.getOrSet(
 *       cache.cacheKeys.order(id),
 *       () => orderService.getById(id),
 *       300 // 5 minutes
 *     );
 *     
 *     res.json({ success: true, order });
 *   } catch (error) {
 *     res.status(500).json({ error: error.message });
 *   }
 * };
 * 
 * // After updating an order:
 * await cache.invalidateOrder(orderId);
 */

module.exports = {
  getOrSet,
  set,
  get,
  del,
  delPattern,
  invalidateOrder,
  invalidateUser,
  cacheKeys,
};
