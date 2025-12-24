'use client';

import React, { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { 
  requestNotificationPermission, 
  showBrowserNotification,
  getNotificationPermission,
  type NotificationPermission 
} from '@/utils/browserNotifications';

interface ToastContextType {
  showToast: (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  showToastWithBrowserNotification: (
    title: string, 
    message: string, 
    type: 'success' | 'error' | 'warning' | 'info',
    options?: { onClick?: () => void; requireInteraction?: boolean }
  ) => void;
  notificationPermission: NotificationPermission;
  requestPermission: () => Promise<void>;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    // Check initial permission status
    const initialPermission = getNotificationPermission();
    setNotificationPermission(initialPermission);

    // Poll for permission changes (some browsers don't fire events)
    const checkPermission = () => {
      const currentPermission = getNotificationPermission();
      if (currentPermission !== notificationPermission) {
        setNotificationPermission(currentPermission);
      }
    };

    const interval = setInterval(checkPermission, 1000);
    return () => clearInterval(interval);
  }, [notificationPermission]);

  const requestPermission = async () => {
    const permission = await requestNotificationPermission();
    setNotificationPermission(permission);
  };

  const showToast = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    const styles: Record<string, React.CSSProperties> = {
      success: {
        '--normal-bg': 'color-mix(in oklab, light-dark(var(--color-green-600), var(--color-green-400)) 10%, var(--background))',
        '--normal-text': 'light-dark(var(--color-green-600), var(--color-green-400))',
        '--normal-border': 'light-dark(var(--color-green-600), var(--color-green-400))'
      } as React.CSSProperties,
      error: {
        '--normal-bg': 'color-mix(in oklab, light-dark(var(--color-red-600), var(--color-red-400)) 10%, var(--background))',
        '--normal-text': 'light-dark(var(--color-red-600), var(--color-red-400))',
        '--normal-border': 'light-dark(var(--color-red-600), var(--color-red-400))'
      } as React.CSSProperties,
      warning: {
        '--normal-bg': 'color-mix(in oklab, light-dark(var(--color-amber-600), var(--color-amber-400)) 10%, var(--background))',
        '--normal-text': 'light-dark(var(--color-amber-600), var(--color-amber-400))',
        '--normal-border': 'light-dark(var(--color-amber-600), var(--color-amber-400))'
      } as React.CSSProperties,
      info: {
        '--normal-bg': 'color-mix(in oklab, light-dark(var(--color-blue-600), var(--color-blue-400)) 10%, var(--background))',
        '--normal-text': 'light-dark(var(--color-blue-600), var(--color-blue-400))',
        '--normal-border': 'light-dark(var(--color-blue-600), var(--color-blue-400))'
      } as React.CSSProperties
    };

    const toastFn = type === 'error' ? toast.error : 
                    type === 'warning' ? toast.warning :
                    type === 'success' ? toast.success : toast;

    toastFn(title, {
      description: message,
      style: styles[type]
    });
  };

  const showToastWithBrowserNotification = (
    title: string, 
    message: string, 
    type: 'success' | 'error' | 'warning' | 'info',
    options?: { onClick?: () => void; requireInteraction?: boolean }
  ) => {
    // Always show toast
    showToast(title, message, type);

    // Also show browser notification if permission granted
    if (notificationPermission === 'granted') {
      // Map notification type to icon emoji
      const iconMap = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
      };

      showBrowserNotification({
        title: `${iconMap[type]} ${title}`,
        body: message,
        tag: `notification-${Date.now()}`,
        requireInteraction: options?.requireInteraction || type === 'error',
        onClick: options?.onClick,
      });
    }
  };

  return (
    <ToastContext.Provider value={{ 
      showToast, 
      showToastWithBrowserNotification,
      notificationPermission,
      requestPermission
    }}>
      {children}
      <Toaster position="top-right" richColors />
    </ToastContext.Provider>
  );
}