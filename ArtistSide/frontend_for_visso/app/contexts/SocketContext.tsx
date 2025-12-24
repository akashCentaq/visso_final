"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinOrderRoom: (orderId: string) => void;
  leaveOrderRoom: (orderId: string) => void;
  joinUserRoom: (userId: string) => void;
  joinOrganizationRoom: (orgId: string) => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  joinOrderRoom: () => {},
  leaveOrderRoom: () => {},
  joinUserRoom: () => {},
  joinOrganizationRoom: () => {},
});

export const useSocket = () => useContext(SocketContext);

interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize Socket.IO connection
    const socketInstance = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://192.168.18.92:8000', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      console.log('✅ Socket connected:', socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    socketInstance.on('error', (error) => {
      console.error('Socket error:', error);
    });

    setSocket(socketInstance);

    // Cleanup on unmount
    return () => {
      socketInstance.close();
    };
  }, []);

  const joinOrderRoom = useCallback((orderId: string) => {
    if (socket && isConnected) {
      socket.emit('join-order-room', orderId);
      console.log(`📦 Joined order room: ${orderId}`);
    }
  }, [socket, isConnected]);

  const leaveOrderRoom = useCallback((orderId: string) => {
    if (socket && isConnected) {
      socket.emit('leave-order-room', orderId);
      console.log(`📦 Left order room: ${orderId}`);
    }
  }, [socket, isConnected]);

  const joinUserRoom = useCallback((userId: string) => {
    if (socket && isConnected) {
      socket.emit('join-user-room', userId);
      console.log(`👤 Joined user room: ${userId}`);
    }
  }, [socket, isConnected]);

  const joinOrganizationRoom = useCallback((orgId: string) => {
    if (socket && isConnected) {
      socket.emit('join-organization-room', orgId);
      console.log(`🏢 Joined organization room: ${orgId}`);
    }
  }, [socket, isConnected]);

  const value = {
    socket,
    isConnected,
    joinOrderRoom,
    leaveOrderRoom,
    joinUserRoom,
    joinOrganizationRoom,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
