# 🚀 Quick Start: Redis & Real-time Updates

## What's Been Set Up

Your application now has **real-time updates** powered by Redis and Socket.IO! Whenever data changes on the backend, it automatically reflects in the frontend without page refresh.

## Files Created/Modified

### Backend
- ✅ `config/redisConfig.js` - Redis connection setup with authentication
- ✅ `socket/socketServer.js` - Socket.IO server with Redis adapter
- ✅ `utils/socketEmitters.js` - Helper functions to emit events
- ✅ `server.js` - Updated to use Socket.IO with HTTP server
- ✅ `controllers/orderController.js` - Added real-time emissions
- ✅ `controllers/revisionController.js` - Added real-time emissions
- ✅ `test-realtime.js` - Test script for Socket.IO connection

### Frontend
- ✅ `app/contexts/SocketContext.tsx` - Socket.IO React context
- ✅ `app/layout.tsx` - Added SocketProvider
- ✅ `hooks/useRealtimeHooks.ts` - Custom hooks for real-time data
- ✅ `components/ExampleOrderRealtime.tsx` - Example component

### Documentation
- ✅ `REDIS_REALTIME_SETUP.md` - Complete setup guide
- ✅ `setup-realtime.sh` - Automated setup script
- ✅ `.env.example` - Updated with Redis config

## 🏃 Quick Start (3 Steps)

### 1. Run the Setup Script
```bash
cd /Users/sysadmin/Desktop/visso_revision/ArtistSide
./setup-realtime.sh
```

This will:
- ✅ Check Redis installation
- ✅ Start Redis with password `akash12345`
- ✅ Install required packages
- ✅ Create environment files

### 2. Start Backend
```bash
cd backend_for_visso
npm run dev
```

Look for these logs:
```
✅ Redis client connected successfully
✅ Socket.IO server initialized with Redis adapter
🚀 Server running at http://192.168.18.92:8000
```

### 3. Start Frontend
```bash
cd frontend_for_visso
npm run dev
```

Open your browser and check the console for:
```
✅ Socket connected: <socket-id>
```

## 🧪 Test It Works

### Option 1: Run Test Script
```bash
cd backend_for_visso
node test-realtime.js
```

Keep this running, then create/update an order in your app. You should see events appear in the test script!

### Option 2: Manual Test
1. Open your app in **two different browser windows**
2. Create or update an order in **window 1**
3. Watch it update automatically in **window 2** without refresh! 🎉

## 💡 How to Use in Your Components

### Example: Live Order Updates

```tsx
"use client";
import { useSocket } from '@/app/contexts/SocketContext';

export function MyOrderComponent({ orderId }) {
  const { socket, isConnected, joinOrderRoom } = useSocket();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (socket && isConnected && orderId) {
      // Join the order-specific room
      joinOrderRoom(orderId);

      // Listen for updates
      socket.on('order:updated', (data) => {
        if (data.order.id === orderId) {
          setOrder(data.order);
          // Show toast notification
          toast.success('Order updated!');
        }
      });

      return () => {
        socket.off('order:updated');
      };
    }
  }, [socket, isConnected, orderId]);

  return (
    <div>
      {isConnected ? '🟢 Live' : '🔴 Offline'}
      {/* Your order UI */}
    </div>
  );
}
```

## 📡 Available Events

### You Can Listen To:
- `order:created` - New order
- `order:updated` - Order changed
- `order:status-changed` - Status changed
- `revision:created` - New revision
- `revision:updated` - Revision changed
- `notification:created` - New notification
- `comment:added` - New comment
- `file:uploaded` - File uploaded

### The System Automatically Emits Events When:
- ✅ Orders are created/updated
- ✅ Revisions are created/updated
- ✅ Artists are assigned
- ✅ Order status changes

## 🔧 Redis Configuration

Your Redis is configured with:
- **Host**: `127.0.0.1`
- **Port**: `6379`
- **Password**: `akash12345`

### Check Redis Status:
```bash
redis-cli -a akash12345 ping
# Should return: PONG
```

### View Redis Activity:
```bash
redis-cli -a akash12345 monitor
```

## 🎯 Next Steps

1. **Add more real-time events** to other controllers (comments, uploads, etc.)
2. **Use the provided hooks** in `hooks/useRealtimeHooks.ts`
3. **Add authentication** to Socket.IO connections
4. **Customize events** for your specific needs
5. **Add toast notifications** when events occur

## 📚 Full Documentation

For detailed documentation, see:
- `REDIS_REALTIME_SETUP.md` - Complete guide
- `hooks/useRealtimeHooks.ts` - Example hooks
- `components/ExampleOrderRealtime.tsx` - Example component

## 🐛 Troubleshooting

### Backend won't start?
```bash
# Check Redis is running
redis-cli -a akash12345 ping

# Start Redis if needed
redis-server --requirepass akash12345
```

### Frontend not connecting?
1. Check `NEXT_PUBLIC_BACKEND_URL` in `.env.local`
2. Look for CORS errors in browser console
3. Ensure backend is running

### No real-time updates?
1. Check browser console for "Socket connected"
2. Verify you're joining the correct room
3. Check backend logs for event emissions

## 🎉 You're All Set!

Your application now has:
- ✅ Redis caching and pub/sub
- ✅ Real-time WebSocket connections
- ✅ Automatic frontend updates
- ✅ Scalable architecture
- ✅ Example code to follow

**Any changes to orders, revisions, or other data will now automatically reflect across all connected clients!**
