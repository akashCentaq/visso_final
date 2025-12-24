"use client";

import { useEffect, useState } from 'react';
import { useGlobalRealtimeUpdates } from '@/hooks/useGlobalRealtimeUpdates';

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          setUser(JSON.parse(userStr));
        } catch (error) {
          console.error('Error parsing user:', error);
        }
      }
    }
  }, []);

  // Initialize global real-time updates
  const { isConnected } = useGlobalRealtimeUpdates(user?.id);

  // Show connection status in development
  useEffect(() => {
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      console.log(`🔌 Real-time connection: ${isConnected ? '✅ Connected' : '❌ Disconnected'}`);
    }
  }, [isConnected]);

  return <>{children}</>;
}
