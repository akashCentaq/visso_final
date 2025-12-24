# Redis & Real-time Updates Setup Guide

## Overview
This application uses **Redis** with **Socket.IO** to enable real-time updates across the frontend whenever data changes on the backend.

## Architecture
- **Redis**: Used for caching and as a message broker for Socket.IO
- **Socket.IO**: Handles WebSocket connections for real-time communication
- **Redis Adapter**: Enables horizontal scaling across multiple server instances

## Backend Setup

### 1. Environment Variables
Add these to your `.env` file in the backend:

```env
# Redis Configuration
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=akash12345

# Server Configuration
PORT=8000
FRONTEND_URL=http://localhost:3000
```

### 2. Start Redis Server
Make sure Redis is running with authentication:

```bash
# Start Redis with password
redis-server --requirepass akash12345

# Or if you have Redis installed via Homebrew on macOS:
brew services start redis

# Test connection
redis-cli -a akash12345 ping
# Should return: PONG
```

### 3. Start Backend Server
```bash
cd backend_for_visso
npm install
npm run dev
```

You should see:
```
✅ Redis client connected successfully
✅ Redis publisher connected
✅ Redis subscriber connected
✅ Socket.IO server initialized with Redis adapter
🚀 Server running at http://192.168.18.92:8000
🔌 Socket.IO server ready
```

## Frontend Setup

### 1. Environment Variables
Create/update `.env.local` in the frontend:

```env
NEXT_PUBLIC_API_URL=http://192.168.18.92:8000
NEXT_PUBLIC_BACKEND_URL=http://192.168.18.92:8000
```

### 2. Start Frontend Server
```bash
cd frontend_for_visso
npm install
npm run dev
```

## Real-time Events

### Available Events

#### Order Events
- `order:created` - New order created
- `order:updated` - Order details updated
- `order:status-changed` - Order status changed

#### Revision Events
- `revision:created` - New revision request created
- `revision:updated` - Revision request updated

#### Other Events
- `notification:created` - New notification for user
- `comment:added` - New comment on order
- `file:uploaded` - File uploaded to order
- `stage-log:created` - New stage log entry

### Socket Rooms
The system uses different room types for targeted updates:

1. **User Rooms** (`user-{userId}`)
   - Personal notifications
   - Assigned order updates

2. **Order Rooms** (`order-{orderId}`)
   - Order-specific updates
   - Comments, files, revisions

3. **Organization Rooms** (`organization-{orgId}`)
   - Organization-wide updates
   - All orders in organization

## Usage Examples

### 1. Basic Real-time Order Updates

```tsx
import { useSocket } from '@/app/contexts/SocketContext';

function OrderComponent({ orderId }) {
  const { socket, isConnected, joinOrderRoom } = useSocket();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (socket && isConnected) {
      // Join the order room
      joinOrderRoom(orderId);

      // Listen for updates
      socket.on('order:updated', (data) => {
        setOrder(data.order);
      });

      return () => {
        socket.off('order:updated');
      };
    }
  }, [socket, isConnected, orderId]);

  return (
    <div>
      <span className={isConnected ? 'online' : 'offline'}>
        {isConnected ? '🟢 Live' : '🔴 Offline'}
      </span>
      {/* Your order UI */}
    </div>
  );
}
```

### 2. User Notifications

```tsx
function NotificationBell({ userId }) {
  const { socket, joinUserRoom } = useSocket();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (socket && userId) {
      joinUserRoom(userId);

      socket.on('notification:created', (data) => {
        setNotifications(prev => [data.notification, ...prev]);
      });
    }
  }, [socket, userId]);

  return <div>🔔 {notifications.length}</div>;
}
```

### 3. Order List with Live Updates

```tsx
function OrdersList() {
  const { socket, isConnected } = useSocket();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (socket && isConnected) {
      // New order created
      socket.on('order:created', (data) => {
        setOrders(prev => [data.order, ...prev]);
      });

      // Order updated
      socket.on('order:updated', (data) => {
        setOrders(prev => 
          prev.map(order => 
            order.id === data.order.id ? data.order : order
          )
        );
      });

      return () => {
        socket.off('order:created');
        socket.off('order:updated');
      };
    }
  }, [socket, isConnected]);

  return (
    <div>
      {isConnected && <span>🟢 Live updates enabled</span>}
      {orders.map(order => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
```

## Adding Real-time Events to New Features

When you create a new feature that should update in real-time:

### Backend (Controller)
```javascript
const { emitToOrder, emitToUser } = require('../utils/socketEmitters');

exports.updateSomething = async (req, res) => {
  const updated = await service.update(id, data);
  
  // Emit real-time event
  emitToOrder(orderId, 'something:updated', { data: updated });
  
  res.json({ success: true, data: updated });
};
```

### Frontend (Component)
```tsx
useEffect(() => {
  if (socket) {
    socket.on('something:updated', (data) => {
      // Update your state
      setSomething(data.data);
    });

    return () => socket.off('something:updated');
  }
}, [socket]);
```

## Troubleshooting

### Redis Connection Issues
```bash
# Check if Redis is running
redis-cli -a akash12345 ping

# View Redis logs
redis-cli -a akash12345 monitor
```

### Socket.IO Connection Issues
1. Check CORS settings in `server.js`
2. Verify `NEXT_PUBLIC_BACKEND_URL` is correct
3. Check browser console for WebSocket errors
4. Ensure firewall allows WebSocket connections

### No Real-time Updates
1. Check if socket is connected: Look for green indicator
2. Verify you've joined the correct room
3. Check backend logs for emission events
4. Ensure event names match exactly

## Performance Tips

1. **Only join rooms you need** - Don't join all rooms at once
2. **Unsubscribe on unmount** - Always clean up event listeners
3. **Use Redis for caching** - Reduce database queries
4. **Implement reconnection logic** - Handle network interruptions

## Security Considerations

1. **Authenticate Socket connections** - Verify user tokens
2. **Validate room access** - Don't let users join unauthorized rooms
3. **Sanitize emitted data** - Don't expose sensitive information
4. **Rate limit events** - Prevent spam/abuse

## Scaling

With Redis adapter, you can run multiple server instances:

```bash
# Terminal 1
PORT=8000 npm start

# Terminal 2
PORT=8001 npm start
```

Both servers will share real-time events through Redis pub/sub.

## Next Steps

1. ✅ Redis configured with authentication
2. ✅ Socket.IO server set up with Redis adapter
3. ✅ Frontend context created
4. ✅ Example hooks and components provided
5. 🔲 Add authentication to Socket.IO connections
6. 🔲 Implement room access control
7. 🔲 Add more controllers with real-time events
8. 🔲 Create real-time dashboard
