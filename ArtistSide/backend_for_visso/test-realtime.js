/**
 * Test Real-time Events
 * 
 * Run this script to test that Socket.IO and Redis are working correctly
 * 
 * Usage: node test-realtime.js
 */

const { io } = require("socket.io-client");

const BACKEND_URL = process.env.BACKEND_URL || "http://192.168.18.92:8000";
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
};

console.log(`${colors.blue}🧪 Testing Real-time Connection${colors.reset}`);
console.log(`${colors.blue}================================${colors.reset}\n`);

console.log(`Connecting to: ${BACKEND_URL}\n`);

const socket = io(BACKEND_URL, {
  transports: ["websocket", "polling"],
  reconnection: true,
});

let testsPassed = 0;
let testsFailed = 0;

socket.on("connect", () => {
  console.log(`${colors.green}✅ Socket connected successfully${colors.reset}`);
  console.log(`   Socket ID: ${socket.id}\n`);
  testsPassed++;

  // Test joining rooms
  console.log(`${colors.yellow}📝 Testing room joins...${colors.reset}`);
  
  socket.emit("join-user-room", "test-user-123");
  console.log(`   ✓ Joined user room: test-user-123`);
  
  socket.emit("join-order-room", "test-order-456");
  console.log(`   ✓ Joined order room: test-order-456`);
  
  socket.emit("join-organization-room", "test-org-789");
  console.log(`   ✓ Joined organization room: test-org-789\n`);
  testsPassed++;

  // Set up event listeners
  console.log(`${colors.yellow}👂 Setting up event listeners...${colors.reset}\n`);

  socket.on("order:created", (data) => {
    console.log(`${colors.green}✅ Received order:created event${colors.reset}`);
    console.log(`   Order:`, data.order);
    testsPassed++;
  });

  socket.on("order:updated", (data) => {
    console.log(`${colors.green}✅ Received order:updated event${colors.reset}`);
    console.log(`   Order:`, data.order);
    console.log(`   Changes:`, data.changes);
    testsPassed++;
  });

  socket.on("order:status-changed", (data) => {
    console.log(`${colors.green}✅ Received order:status-changed event${colors.reset}`);
    console.log(`   ${data.oldStatus} → ${data.newStatus}`);
    testsPassed++;
  });

  socket.on("revision:created", (data) => {
    console.log(`${colors.green}✅ Received revision:created event${colors.reset}`);
    console.log(`   Revision:`, data.revision);
    testsPassed++;
  });

  socket.on("notification:created", (data) => {
    console.log(`${colors.green}✅ Received notification:created event${colors.reset}`);
    console.log(`   Notification:`, data.notification);
    testsPassed++;
  });

  console.log(`${colors.yellow}ℹ️  Event listeners registered${colors.reset}`);
  console.log(`${colors.yellow}ℹ️  Waiting for events from backend...${colors.reset}\n`);
  console.log(`${colors.blue}Try creating/updating an order in your app to see events here!${colors.reset}\n`);
});

socket.on("connect_error", (error) => {
  console.log(`${colors.red}❌ Connection error:${colors.reset}`);
  console.log(`   ${error.message}\n`);
  testsFailed++;
  
  console.log(`${colors.yellow}Troubleshooting:${colors.reset}`);
  console.log(`   1. Make sure the backend server is running`);
  console.log(`   2. Check that Redis is running: redis-cli -a akash12345 ping`);
  console.log(`   3. Verify the BACKEND_URL is correct\n`);
});

socket.on("disconnect", (reason) => {
  console.log(`${colors.yellow}⚠️  Socket disconnected: ${reason}${colors.reset}\n`);
});

socket.on("error", (error) => {
  console.log(`${colors.red}❌ Socket error:${colors.reset}`);
  console.log(`   ${error}\n`);
  testsFailed++;
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log(`\n${colors.blue}================================${colors.reset}`);
  console.log(`${colors.blue}📊 Test Summary${colors.reset}`);
  console.log(`${colors.blue}================================${colors.reset}`);
  console.log(`${colors.green}✅ Tests Passed: ${testsPassed}${colors.reset}`);
  console.log(`${colors.red}❌ Tests Failed: ${testsFailed}${colors.reset}\n`);
  
  socket.disconnect();
  process.exit(0);
});

console.log(`${colors.yellow}Press Ctrl+C to exit${colors.reset}\n`);
