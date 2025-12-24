# ✅ Redis & Real-time Setup Checklist

Use this checklist to ensure everything is configured correctly.

## Prerequisites

- [ ] Node.js installed (v16 or higher)
- [ ] npm or yarn package manager
- [ ] Redis installed on your system
- [ ] Terminal access

## Backend Setup

### 1. Redis Installation & Configuration

- [ ] Redis is installed
  ```bash
  redis-server --version
  ```

- [ ] Redis is running with password authentication
  ```bash
  redis-cli -a akash12345 ping
  # Should return: PONG
  ```

- [ ] If Redis not running, start it:
  ```bash
  # macOS (Homebrew)
  brew services start redis
  redis-cli CONFIG SET requirepass akash12345
  
  # OR manually
  redis-server --requirepass akash12345
  ```

### 2. Backend Dependencies

- [ ] Navigate to backend directory
  ```bash
  cd backend_for_visso
  ```

- [ ] Install dependencies
  ```bash
  npm install
  ```

- [ ] Verify @socket.io/redis-adapter is installed
  ```bash
  npm list @socket.io/redis-adapter
  # Should show version 8.x.x or higher
  ```

### 3. Environment Variables

- [ ] Create `.env` file (if doesn't exist)
  ```bash
  cp .env.example .env
  ```

- [ ] Add/verify Redis configuration in `.env`:
  ```env
  REDIS_HOST=127.0.0.1
  REDIS_PORT=6379
  REDIS_PASSWORD=akash12345
  PORT=8000
  FRONTEND_URL=http://localhost:3000
  ```

### 4. Verify Backend Files

- [ ] `config/redisConfig.js` exists and has Redis connection code
- [ ] `socket/socketServer.js` exists and has Socket.IO setup
- [ ] `utils/socketEmitters.js` exists with helper functions
- [ ] `server.js` imports and initializes Socket.IO
- [ ] `controllers/orderController.js` has socket emissions
- [ ] `controllers/revisionController.js` has socket emissions

### 5. Start Backend Server

- [ ] Start the development server
  ```bash
  npm run dev
  ```

- [ ] Verify logs show:
  ```
  ✅ Redis client connected successfully
  ✅ Redis publisher connected
  ✅ Redis subscriber connected
  ✅ Socket.IO server initialized with Redis adapter
  🚀 Server running at http://192.168.18.92:8000
  🔌 Socket.IO server ready
  ```

## Frontend Setup

### 1. Frontend Dependencies

- [ ] Navigate to frontend directory
  ```bash
  cd ../frontend_for_visso
  ```

- [ ] Install dependencies (if needed)
  ```bash
  npm install
  ```

- [ ] Verify socket.io-client is installed
  ```bash
  npm list socket.io-client
  # Should show version 4.x.x or higher
  ```

### 2. Environment Variables

- [ ] Create `.env.local` file
  ```bash
  cp .env.local.example .env.local
  ```

- [ ] Add/verify configuration in `.env.local`:
  ```env
  NEXT_PUBLIC_API_URL=http://192.168.18.92:8000
  NEXT_PUBLIC_BACKEND_URL=http://192.168.18.92:8000
  ```

### 3. Verify Frontend Files

- [ ] `app/contexts/SocketContext.tsx` exists with Socket.IO context
- [ ] `app/layout.tsx` wraps app with `<SocketProvider>`
- [ ] `hooks/useRealtimeHooks.ts` exists with example hooks
- [ ] `components/ExampleOrderRealtime.tsx` exists as reference

### 4. Start Frontend Server

- [ ] Start the development server
  ```bash
  npm run dev
  ```

- [ ] Open browser to `http://localhost:3000`

- [ ] Open browser console (F12) and verify:
  ```
  ✅ Socket connected: <socket-id>
  ```

## Testing

### 1. Test Backend Connection

- [ ] In a new terminal, run test script:
  ```bash
  cd backend_for_visso
  node test-realtime.js
  ```

- [ ] Verify connection message appears:
  ```
  ✅ Socket connected successfully
  ```

### 2. Test Real-time Updates

- [ ] Keep `test-realtime.js` running
- [ ] Open your app in browser
- [ ] Create or update an order
- [ ] Verify event appears in test script console
- [ ] Verify browser console shows connection status

### 3. Test Multi-client Updates

- [ ] Open app in **two different browser windows** (side by side)
- [ ] In window 1: Create or update an order
- [ ] In window 2: Verify the change appears automatically
- [ ] Success! Real-time updates are working! 🎉

## Verification Checklist

### Redis is Working
- [ ] `redis-cli -a akash12345 ping` returns `PONG`
- [ ] Backend logs show Redis connected
- [ ] No Redis connection errors

### Socket.IO is Working
- [ ] Backend logs show "Socket.IO server initialized"
- [ ] Browser console shows "Socket connected"
- [ ] Green indicator appears in UI (if implemented)

### Real-time Events Working
- [ ] Creating an order emits `order:created`
- [ ] Updating an order emits `order:updated`
- [ ] Status changes emit `order:status-changed`
- [ ] Revisions emit `revision:created`
- [ ] Events appear in multiple browser windows

### No Errors
- [ ] No errors in backend console
- [ ] No errors in browser console
- [ ] No CORS errors
- [ ] No WebSocket connection errors

## Common Issues & Solutions

### ❌ Redis Connection Failed
**Solution:**
```bash
# Check if Redis is running
ps aux | grep redis

# Start Redis
redis-server --requirepass akash12345

# Test connection
redis-cli -a akash12345 ping
```

### ❌ Socket.IO Not Connecting
**Solution:**
1. Check `NEXT_PUBLIC_BACKEND_URL` is correct
2. Verify backend is running
3. Check CORS settings in `server.js`
4. Look for firewall blocking WebSocket

### ❌ No Real-time Updates
**Solution:**
1. Check browser console for "Socket connected"
2. Verify you're joining correct room (`joinOrderRoom(orderId)`)
3. Check backend logs for event emissions
4. Ensure event names match exactly

### ❌ Module Not Found Errors
**Solution:**
```bash
# Backend
cd backend_for_visso
npm install @socket.io/redis-adapter ioredis

# Frontend
cd frontend_for_visso
npm install socket.io-client
```

## Production Checklist

Before deploying to production:

- [ ] Change Redis password from `akash12345` to secure password
- [ ] Update `FRONTEND_URL` in backend .env
- [ ] Update `NEXT_PUBLIC_BACKEND_URL` in frontend .env
- [ ] Set up Redis with persistent storage
- [ ] Enable Redis authentication in production
- [ ] Configure CORS for production domain only
- [ ] Add Socket.IO authentication middleware
- [ ] Implement room access control
- [ ] Set up Redis cluster for high availability
- [ ] Add error logging and monitoring
- [ ] Test with load balancer (multiple backend instances)

## Performance Optimization

- [ ] Implement Redis caching for frequently accessed data
- [ ] Add rate limiting for Socket.IO events
- [ ] Optimize event payload size
- [ ] Use Redis for session storage
- [ ] Monitor Redis memory usage
- [ ] Set up Redis eviction policies

## Security Checklist

- [ ] Redis requires authentication
- [ ] Socket.IO validates user sessions
- [ ] Room access is restricted by permissions
- [ ] Sensitive data is not emitted in events
- [ ] CORS is configured for specific origins
- [ ] Rate limiting is in place
- [ ] Events are sanitized before emission

## Documentation Read

- [ ] Read `REALTIME_QUICKSTART.md`
- [ ] Read `REDIS_REALTIME_SETUP.md`
- [ ] Review `hooks/useRealtimeHooks.ts`
- [ ] Review `components/ExampleOrderRealtime.tsx`
- [ ] Understand event naming conventions

## Next Steps

After completing this checklist:

1. [ ] Integrate real-time hooks into your existing components
2. [ ] Add real-time events to remaining controllers
3. [ ] Implement toast notifications for events
4. [ ] Add user presence indicators
5. [ ] Build real-time dashboard
6. [ ] Add typing indicators for comments
7. [ ] Implement live collaboration features

---

## 🎉 All Done?

If all checkboxes are checked:
- ✅ Redis is configured and running
- ✅ Backend emits real-time events
- ✅ Frontend receives updates automatically
- ✅ Multi-client updates work
- ✅ No errors in console

**Congratulations! Your real-time system is fully operational!** 🚀

Need help? Check the troubleshooting section or review the documentation files.
