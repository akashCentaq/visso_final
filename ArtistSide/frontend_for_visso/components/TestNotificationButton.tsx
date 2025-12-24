'use client';

import React from 'react';
import { useToast } from '@/app/providers/ToastProvider';
import { Bell } from 'lucide-react';

/**
 * Test component for browser notifications
 * Use this to test if notifications are working properly
 */
export const TestNotificationButton: React.FC = () => {
  const { showToastWithBrowserNotification, notificationPermission } = useToast();

  const handleTest = () => {
    showToastWithBrowserNotification(
      'Test Notification',
      'This is a test notification to verify that browser notifications are working correctly!',
      'info',
      {
        onClick: () => {
          console.log('Notification clicked!');
        }
      }
    );
  };

  return (
    <button
      onClick={handleTest}
      disabled={notificationPermission !== 'granted'}
      className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
    >
      <Bell className="h-4 w-4" />
      <span>Test Notification</span>
    </button>
  );
};
