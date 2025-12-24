# Real-time System Architecture Diagram

## System Overview

```
┌───────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                         BROWSER CLIENTS                                 │
│                                                                         │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐            │
│  │   Client 1   │    │   Client 2   │    │   Client 3   │            │
│  │  (Next.js)   │    │  (Next.js)   │    │  (Next.js)   │            │
│  │              │    │              │    │              │            │
│  │ SocketContext│    │ SocketContext│    │ SocketContext│            │
│  │ 🟢 Connected │    │ 🟢 Connected │    │ 🟢 Connected │            │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘            │
│         │                   │                   │                     │
└─────────┼───────────────────┼───────────────────┼─────────────────────┘
          │                   │                   │
          │    WebSocket      │   WebSocket       │  WebSocket
          │                   │                   │
          ▼                   ▼                   ▼
┌───────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                    SOCKET.IO SERVER (Backend)                           │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────┐   │
│  │                     Connection Manager                         │   │
│  │                                                                 │   │
│  │  Room: user-123        ┌─────────────┐                        │   │
│  │  └─ Client 1           │   Events    │                        │   │
│  │                        │             │                        │   │
│  │  Room: order-456       │  Created    │                        │   │
│  │  └─ Client 1, 2        │  Updated    │                        │   │
│  │                        │  Deleted    │                        │   │
│  │  Room: organization-789│  Status Δ   │                        │   │
│  │  └─ Client 1, 2, 3     └─────────────┘                        │   │
│  └───────────────────────────────────────────────────────────────┘   │
│                                    │                                   │
│                                    ▼                                   │
│  ┌───────────────────────────────────────────────────────────────┐   │
│  │                    Redis Adapter                               │   │
│  │  • Synchronizes events across server instances                 │   │
│  │  • Enables horizontal scaling                                  │   │
│  └───────────────────────┬───────────────────────────────────────┘   │
│                          │                                             │
└──────────────────────────┼─────────────────────────────────────────────┘
                           │
                           │ Pub/Sub
                           │
                           ▼
┌───────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                            REDIS                                        │
│                     (Message Broker + Cache)                            │
│                                                                         │
│  ┌─────────────────────┐         ┌─────────────────────┐              │
│  │   Pub/Sub Channels  │         │    Cache Storage     │              │
│  │                     │         │                      │              │
│  │ socket.io#/#        │         │ order:123            │              │
│  │ socket.io-adapter#  │         │ orders:all           │              │
│  │                     │         │ user:456             │              │
│  └─────────────────────┘         └─────────────────────┘              │
│                                                                         │
│  Password: akash12345                                                   │
│  Port: 6379                                                             │
└───────────────────────────────────────────────────────────────────────┘
```

## Event Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Event Lifecycle                                  │
└─────────────────────────────────────────────────────────────────────────┘

1. USER ACTION
   │
   │  User updates an order in Browser
   │
   ▼
┌──────────────────────────────────────┐
│  Frontend (Next.js)                  │
│  • User clicks "Update Order"        │
│  • API call to backend               │
└──────────────┬───────────────────────┘
               │
               │ HTTP POST /api/orders/123
               │
               ▼
┌──────────────────────────────────────┐
│  Backend Controller                  │
│  orderController.updateOrder()       │
│                                      │
│  1. Update database                  │
│  2. Get updated order                │
│  3. Emit Socket event ────────┐     │
└──────────────┬────────────────│─────┘
               │                │
               │ Response       │ emitOrderUpdated(order)
               │                │
               ▼                ▼
┌──────────────────────┐  ┌─────────────────────────┐
│  Original Client     │  │   Socket.IO Server      │
│  • Receives response │  │   • Emit to rooms:      │
│  • Updates local UI  │  │     - order:123         │
└──────────────────────┘  │     - user:456          │
                          │     - organization:789  │
                          └──────────┬──────────────┘
                                     │
                          ┌──────────┴──────────┐
                          │                     │
                          ▼                     ▼
                    ┌──────────┐          ┌──────────┐
                    │ Client 2 │          │ Client 3 │
                    │          │          │          │
                    │ Receives │          │ Receives │
                    │ 'order:  │          │ 'order:  │
                    │ updated' │          │ updated' │
                    │ event    │          │ event    │
                    │          │          │          │
                    │ Updates  │          │ Updates  │
                    │ UI auto  │          │ UI auto  │
                    └──────────┘          └──────────┘

2. REAL-TIME UPDATE
   
   All connected clients receive the update instantly!
   No page refresh needed!
```

## Room-based Messaging

```
┌─────────────────────────────────────────────────────────────────┐
│                      Socket.IO Rooms                             │
└─────────────────────────────────────────────────────────────────┘

┌────────────────────┐
│  User Rooms        │  Purpose: Personal notifications
│  user-{userId}     │  
│                    │  Events:
│  ┌──────────────┐  │  • notification:created
│  │  User 123    │◄─┼─ • order:assigned
│  └──────────────┘  │  • mention:received
└────────────────────┘

┌────────────────────┐
│  Order Rooms       │  Purpose: Order-specific updates
│  order-{orderId}   │
│                    │  Events:
│  ┌──────────────┐  │  • order:updated
│  │  Order 456   │◄─┼─ • comment:added
│  │              │  │  • file:uploaded
│  │ Members:     │  │  • revision:created
│  │ - Client 1   │  │  • status:changed
│  │ - Client 2   │  │
│  └──────────────┘  │
└────────────────────┘

┌────────────────────┐
│  Organization      │  Purpose: Organization-wide updates
│  Rooms             │
│  organization-     │  Events:
│  {orgId}           │  • order:created (new orders)
│                    │  • user:joined
│  ┌──────────────┐  │  • announcement:posted
│  │  Org 789     │◄─┼─ • settings:changed
│  │              │  │
│  │ All members  │  │
│  │ of org       │  │
│  └──────────────┘  │
└────────────────────┘

┌────────────────────┐
│  Global/Broadcast  │  Purpose: System-wide notifications
│                    │
│  ┌──────────────┐  │  Events:
│  │ All Clients  │◄─┼─ • maintenance:scheduled
│  └──────────────┘  │  • system:update
└────────────────────┘
```

## Horizontal Scaling with Redis

```
┌─────────────────────────────────────────────────────────────────┐
│          Multiple Server Instances (Load Balanced)               │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
│  Server Instance │      │  Server Instance │      │  Server Instance │
│       :8000      │      │       :8001      │      │       :8002      │
│                  │      │                  │      │                  │
│  Connected:      │      │  Connected:      │      │  Connected:      │
│  - Client 1      │      │  - Client 2      │      │  - Client 3      │
│  - Client 4      │      │  - Client 5      │      │  - Client 6      │
│                  │      │                  │      │                  │
│  ┌────────────┐  │      │  ┌────────────┐  │      │  ┌────────────┐  │
│  │Redis Adapter│  │      │  │Redis Adapter│  │      │  │Redis Adapter│  │
│  └──────┬─────┘  │      │  └──────┬─────┘  │      │  └──────┬─────┘  │
└─────────┼────────┘      └─────────┼────────┘      └─────────┼────────┘
          │                         │                         │
          └─────────────┬───────────┴─────────────┬───────────┘
                        │                         │
                        ▼                         ▼
                 ┌──────────────────────────────────┐
                 │            Redis                 │
                 │         Pub/Sub Hub              │
                 │                                  │
                 │  • Synchronizes all instances    │
                 │  • Broadcasts events to all      │
                 │  • Ensures consistency           │
                 └──────────────────────────────────┘

Event from Server 1 → Redis → All Servers → All Connected Clients
```

## Data Flow: Create Order Example

```
Step 1: User creates order in Browser (Client 1)
        ↓
Step 2: POST /api/orders
        ↓
Step 3: orderController.createOrder()
        - Save to database
        - Get created order
        ↓
Step 4: emitOrderCreated(order)
        ↓
Step 5: Socket.IO emits to:
        - order:{orderId} room
        - user:{clientId} room
        - organization:{orgId} room
        ↓
Step 6: Redis publishes event
        ↓
Step 7: All server instances receive event
        ↓
Step 8: All connected clients in those rooms receive:
        {
          event: 'order:created',
          data: { order: {...} }
        }
        ↓
Step 9: Clients update UI automatically
        - Client 1: Already has the order (from response)
        - Client 2: Adds order to their list (real-time)
        - Client 3: Shows notification (real-time)
```

## Authentication Flow (Future Enhancement)

```
┌─────────────────────────────────────────────────────────────┐
│              Authenticated Socket Connection                 │
└─────────────────────────────────────────────────────────────┘

Client Login
    ↓
Receive JWT Token
    ↓
Connect to Socket.IO with token
    ↓
io(url, {
  auth: { token: 'JWT_TOKEN' }
})
    ↓
Backend Middleware validates token
    ↓
socket.user = decodedUser
    ↓
Only join rooms user has access to
    ↓
Filter events based on permissions
```

## Performance Optimization Flow

```
Request → Check Redis Cache → Found? → Return cached data
              ↓
              Not found
              ↓
          Query Database
              ↓
          Cache result (TTL: 5 min)
              ↓
          Return data
              ↓
      On update: Invalidate cache
```

## Error Handling Flow

```
Redis Connection Lost
    ↓
Automatic Reconnection (retry strategy)
    ↓
If fails → Fallback to direct DB queries
    ↓
Socket.IO still works (without multi-server sync)
    ↓
Log error for monitoring
```

---

## Key Points

1. **Rooms** - Clients join rooms to receive targeted updates
2. **Redis** - Enables horizontal scaling across servers
3. **Events** - Standardized event names for consistency
4. **Real-time** - Updates happen instantly without polling
5. **Scalable** - Can handle multiple server instances
6. **Resilient** - Falls back gracefully if Redis fails

## Connection States

```
Frontend States:
┌─────────────┐
│ Connecting  │ → Attempting to connect
├─────────────┤
│ Connected   │ → 🟢 Live and receiving updates
├─────────────┤
│ Disconnected│ → 🔴 Lost connection
├─────────────┤
│ Reconnecting│ → ⚠️ Trying to reconnect
└─────────────┘
```

This architecture ensures:
- ✅ Real-time updates across all clients
- ✅ Scalability with multiple servers
- ✅ Reliable message delivery
- ✅ Targeted notifications
- ✅ Efficient resource usage
