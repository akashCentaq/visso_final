'use client';

import React from 'react';
import { NotificationSettings } from '@/components/NotificationSettings';
import { TestNotificationButton } from '@/components/TestNotificationButton';
import { useToast } from '@/app/providers/ToastProvider';
import { Bell, Settings, TestTube } from 'lucide-react';

/**
 * Example page showing notification settings and testing
 * You can integrate this into your settings or preferences page
 */
export default function NotificationPreferencesPage() {
  const { showToastWithBrowserNotification, notificationPermission } = useToast();

  const testNotifications = [
    {
      title: 'Success Notification',
      message: 'Your order has been completed successfully!',
      type: 'success' as const,
    },
    {
      title: 'Warning Notification',
      message: 'Your order is approaching the deadline.',
      type: 'warning' as const,
    },
    {
      title: 'Error Notification',
      message: 'Failed to upload the file. Please try again.',
      type: 'error' as const,
    },
    {
      title: 'Info Notification',
      message: 'You have a new comment on your order.',
      type: 'info' as const,
    },
  ];

  const handleTestNotification = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    showToastWithBrowserNotification(title, message, type, {
      onClick: () => {
        console.log(`Notification clicked: ${title}`);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3">
            <Bell className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notification Preferences</h1>
              <p className="text-gray-600 mt-1">
                Manage how you receive notifications and test them
              </p>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Settings className="h-5 w-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Browser Notifications</h2>
          </div>
          <NotificationSettings />
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">How it works</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>In-app toasts:</strong> Always appear in the top-right corner</li>
              <li>• <strong>Browser notifications:</strong> Appear even when you&apos;re on another tab</li>
              <li>• <strong>Click notifications:</strong> Brings you back to the app</li>
              <li>• <strong>Priority-based:</strong> Critical notifications require your attention</li>
            </ul>
          </div>
        </div>

        {/* Test Notifications */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <TestTube className="h-5 w-5 text-gray-700" />
              <h2 className="text-lg font-semibold text-gray-900">Test Notifications</h2>
            </div>
            <TestNotificationButton />
          </div>

          {notificationPermission !== 'granted' && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800">
              Enable browser notifications above to see them in action!
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testNotifications.map((notification, index) => (
              <button
                key={index}
                onClick={() => handleTestNotification(notification.title, notification.message, notification.type)}
                className={`p-4 rounded-lg border-2 text-left transition-all hover:shadow-md ${
                  notification.type === 'success'
                    ? 'border-green-200 bg-green-50 hover:bg-green-100'
                    : notification.type === 'error'
                    ? 'border-red-200 bg-red-50 hover:bg-red-100'
                    : notification.type === 'warning'
                    ? 'border-yellow-200 bg-yellow-50 hover:bg-yellow-100'
                    : 'border-blue-200 bg-blue-50 hover:bg-blue-100'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 mb-1">{notification.title}</h3>
                    <p className="text-sm text-gray-600">{notification.message}</p>
                  </div>
                  <span className={`ml-2 px-2 py-1 text-xs font-medium rounded ${
                    notification.type === 'success'
                      ? 'bg-green-200 text-green-800'
                      : notification.type === 'error'
                      ? 'bg-red-200 text-red-800'
                      : notification.type === 'warning'
                      ? 'bg-yellow-200 text-yellow-800'
                      : 'bg-blue-200 text-blue-800'
                  }`}>
                    {notification.type}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Real-time Notifications Info */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Real-time Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Order Events</h3>
              <ul className="text-gray-600 space-y-1">
                <li>• Order created</li>
                <li>• Order updated</li>
                <li>• Status changed</li>
              </ul>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Communication</h3>
              <ul className="text-gray-600 space-y-1">
                <li>• New comments</li>
                <li>• File uploads</li>
                <li>• Mentions</li>
              </ul>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Revisions</h3>
              <ul className="text-gray-600 space-y-1">
                <li>• Revision created</li>
                <li>• Revision updated</li>
                <li>• Revision completed</li>
              </ul>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">System</h3>
              <ul className="text-gray-600 space-y-1">
                <li>• Stage log updates</li>
                <li>• User assignments</li>
                <li>• Organization changes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
