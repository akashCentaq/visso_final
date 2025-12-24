/**
 * Example Component: OrderDetailsWithRealtime
 * 
 * This demonstrates how to use Socket.IO for real-time order updates
 */

"use client";

import React, { useEffect, useState } from 'react';
import { useSocket } from '@/app/contexts/SocketContext';

interface OrderDetailsProps {
  orderId: string;
  initialOrder?: any;
}

export const OrderDetailsWithRealtime: React.FC<OrderDetailsProps> = ({ 
  orderId, 
  initialOrder 
}) => {
  const { socket, isConnected, joinOrderRoom, leaveOrderRoom } = useSocket();
  const [order, setOrder] = useState(initialOrder);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Fetch initial order data
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${orderId}`);
        const data = await response.json();
        if (data.success) {
          setOrder(data.order);
        }
      } catch (error) {
        console.error('Failed to fetch order:', error);
      }
    };

    if (!initialOrder) {
      fetchOrder();
    }
  }, [orderId, initialOrder]);

  // Set up real-time listeners
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Join the order-specific room
    joinOrderRoom(orderId);

    // Listen for order updates
    const handleOrderUpdated = (data: { order: any; changes: any }) => {
      if (data.order.id === orderId) {
        console.log('📦 Order updated in real-time:', data.changes);
        setOrder(data.order);
        setLastUpdate(new Date());
      }
    };

    // Listen for status changes
    const handleStatusChanged = (data: { 
      order: any; 
      oldStatus: string; 
      newStatus: string 
    }) => {
      if (data.order.id === orderId) {
        console.log(`Status changed: ${data.oldStatus} → ${data.newStatus}`);
        setOrder(data.order);
        setLastUpdate(new Date());
      }
    };

    // Listen for revision events on this order
    const handleRevisionCreated = (data: { revision: any }) => {
      if (data.revision.orderId === orderId) {
        console.log('🔄 New revision created for this order');
        // Optionally refetch order or update revision list
      }
    };

    // Listen for file uploads
    const handleFileUploaded = (data: { file: any }) => {
      console.log('📎 File uploaded to order');
      // Update order or file list
    };

    // Attach event listeners
    socket.on('order:updated', handleOrderUpdated);
    socket.on('order:status-changed', handleStatusChanged);
    socket.on('revision:created', handleRevisionCreated);
    socket.on('file:uploaded', handleFileUploaded);

    // Cleanup
    return () => {
      socket.off('order:updated', handleOrderUpdated);
      socket.off('order:status-changed', handleStatusChanged);
      socket.off('revision:created', handleRevisionCreated);
      socket.off('file:uploaded', handleFileUploaded);
      leaveOrderRoom(orderId);
    };
  }, [socket, isConnected, orderId, joinOrderRoom, leaveOrderRoom]);

  if (!order) {
    return <div>Loading order...</div>;
  }

  return (
    <div className="p-4 border rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">{order.title}</h2>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-600">
            {isConnected ? 'Live' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Client:</strong> {order.clientId}</p>
        {order.assignedToId && (
          <p><strong>Assigned To:</strong> {order.assignedToId}</p>
        )}
        {lastUpdate && (
          <p className="text-sm text-gray-500">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  );
};

export default OrderDetailsWithRealtime;
