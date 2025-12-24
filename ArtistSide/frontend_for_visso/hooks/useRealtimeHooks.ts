/**
 * Example Hook: useOrderRealtime
 * 
 * This hook demonstrates how to listen to real-time order updates
 * and automatically update your local state.
 */

"use client";

import { useEffect, useState } from 'react';
import { useSocket } from '@/app/contexts/SocketContext';

interface Order {
  id: string;
  title: string;
  status: string;
  [key: string]: any;
}

export const useOrderRealtime = (orderId?: string) => {
  const { socket, isConnected, joinOrderRoom, leaveOrderRoom } = useSocket();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Join order-specific room if orderId provided
    if (orderId) {
      joinOrderRoom(orderId);
    }

    // Listen for order created events
    const handleOrderCreated = (data: { order: Order }) => {
      console.log('📦 New order created:', data.order);
      // You might want to update a list of orders here
    };

    // Listen for order updated events
    const handleOrderUpdated = (data: { order: Order; changes: any }) => {
      console.log('📦 Order updated:', data.order);
      if (orderId && data.order.id === orderId) {
        setOrder(data.order);
      }
    };

    // Listen for order status changes
    const handleOrderStatusChanged = (data: { 
      order: Order; 
      oldStatus: string; 
      newStatus: string 
    }) => {
      console.log(`📦 Order status changed: ${data.oldStatus} → ${data.newStatus}`);
      if (orderId && data.order.id === orderId) {
        setOrder(data.order);
      }
    };

    // Attach event listeners
    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:status-changed', handleOrderStatusChanged);

    // Cleanup
    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:status-changed', handleOrderStatusChanged);
      
      if (orderId) {
        leaveOrderRoom(orderId);
      }
    };
  }, [socket, isConnected, orderId, joinOrderRoom, leaveOrderRoom]);

  return { order, setOrder, isConnected };
};

/**
 * Example Hook: useRevisionRealtime
 * 
 * Listen to revision-related real-time events
 */
export const useRevisionRealtime = (orderId?: string) => {
  const { socket, isConnected, joinOrderRoom, leaveOrderRoom } = useSocket();
  const [revisions, setRevisions] = useState<any[]>([]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    if (orderId) {
      joinOrderRoom(orderId);
    }

    const handleRevisionCreated = (data: { revision: any }) => {
      console.log('🔄 New revision created:', data.revision);
      setRevisions(prev => [...prev, data.revision]);
    };

    const handleRevisionUpdated = (data: { revision: any; changes: any }) => {
      console.log('🔄 Revision updated:', data.revision);
      setRevisions(prev =>
        prev.map(rev => 
          rev.id === data.revision.id ? data.revision : rev
        )
      );
    };

    socket.on('revision:created', handleRevisionCreated);
    socket.on('revision:updated', handleRevisionUpdated);

    return () => {
      socket.off('revision:created', handleRevisionCreated);
      socket.off('revision:updated', handleRevisionUpdated);
      
      if (orderId) {
        leaveOrderRoom(orderId);
      }
    };
  }, [socket, isConnected, orderId, joinOrderRoom, leaveOrderRoom]);

  return { revisions, setRevisions, isConnected };
};

/**
 * Example Hook: useNotificationRealtime
 * 
 * Listen to notification events for the current user
 */
export const useNotificationRealtime = (userId?: string) => {
  const { socket, isConnected, joinUserRoom } = useSocket();
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!socket || !isConnected || !userId) return;

    // Join user-specific room
    joinUserRoom(userId);

    const handleNotificationCreated = (data: { notification: any }) => {
      console.log('🔔 New notification:', data.notification);
      setNotifications(prev => [data.notification, ...prev]);
    };

    socket.on('notification:created', handleNotificationCreated);

    return () => {
      socket.off('notification:created', handleNotificationCreated);
    };
  }, [socket, isConnected, userId, joinUserRoom]);

  return { notifications, setNotifications, isConnected };
};
