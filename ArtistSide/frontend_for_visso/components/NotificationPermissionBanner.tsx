'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/app/providers/ToastProvider';
import { Bell, X } from 'lucide-react';

/**
 * Banner component that prompts users to enable browser notifications
 * Shows only when permission is 'default' (not yet asked)
 */
export const NotificationPermissionBanner: React.FC = () => {
  const { notificationPermission, requestPermission } = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Set client-side flag
    setIsClient(true);
    
    // Check if user previously dismissed the banner
    const wasDismissed = localStorage.getItem('notification-banner-dismissed');
    if (wasDismissed) {
      setDismissed(true);
    }
  }, []);

  const handleEnable = async () => {
    await requestPermission();
    setDismissed(true);
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('notification-banner-dismissed', 'true');
  };

  // Don't render on server-side
  if (!isClient) {
    return null;
  }

  // Don't show if dismissed, permission already decided, or not supported
  if (dismissed || notificationPermission !== 'default' || !('Notification' in window)) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap">
          <div className="flex items-center flex-1">
            <Bell className="h-5 w-5 mr-3" />
            <p className="font-medium text-sm">
              Enable browser notifications to get instant updates even when you&apos;re on another tab
            </p>
          </div>
          <div className="flex items-center space-x-3 mt-2 sm:mt-0">
            <button
              onClick={handleEnable}
              className="bg-white text-blue-600 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors"
            >
              Enable Notifications
            </button>
            <button
              onClick={handleDismiss}
              className="text-white hover:text-blue-100 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
