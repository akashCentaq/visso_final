'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/app/providers/ToastProvider';
import { Bell, BellOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

/**
 * Notification Settings Component
 * Allows users to manage browser notification permissions
 */
export const NotificationSettings: React.FC = () => {
  const { notificationPermission, requestPermission } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const getPermissionStatus = () => {
    switch (notificationPermission) {
      case 'granted':
        return {
          icon: <CheckCircle className="h-5 w-5 text-green-500" />,
          text: 'Browser notifications are enabled',
          color: 'text-green-700',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        };
      case 'denied':
        return {
          icon: <XCircle className="h-5 w-5 text-red-500" />,
          text: 'Browser notifications are blocked',
          color: 'text-red-700',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200'
        };
      default:
        return {
          icon: <AlertCircle className="h-5 w-5 text-yellow-500" />,
          text: 'Browser notifications are not enabled',
          color: 'text-yellow-700',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200'
        };
    }
  };

  const status = getPermissionStatus();

  if (!isClient) {
    return (
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg animate-pulse">
        <div className="h-20 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (!('Notification' in window)) {
    return (
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <BellOff className="h-5 w-5 text-gray-500 mt-0.5" />
          <div>
            <h3 className="font-medium text-gray-900">Browser notifications not supported</h3>
            <p className="text-sm text-gray-600 mt-1">
              Your browser doesn&apos;t support desktop notifications.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 border rounded-lg ${status.bgColor} ${status.borderColor}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          {status.icon}
          <div>
            <h3 className={`font-medium ${status.color}`}>{status.text}</h3>
            <p className="text-sm text-gray-600 mt-1">
              {notificationPermission === 'granted' && (
                'You&apos;ll receive browser notifications for important updates.'
              )}
              {notificationPermission === 'denied' && (
                'To enable notifications, please update your browser settings.'
              )}
              {notificationPermission === 'default' && (
                'Enable browser notifications to stay updated even when you&apos;re on another tab.'
              )}
            </p>
          </div>
        </div>
        {notificationPermission === 'default' && (
          <button
            onClick={requestPermission}
            className="ml-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Bell className="h-4 w-4" />
            <span>Enable</span>
          </button>
        )}
      </div>
      
      {notificationPermission === 'denied' && (
        <div className="mt-3 text-sm text-gray-700">
          <p className="font-medium">To enable notifications:</p>
          <ol className="list-decimal list-inside mt-1 space-y-1">
            <li>Click the lock icon in your browser&apos;s address bar</li>
            <li>Find &quot;Notifications&quot; in the permissions list</li>
            <li>Change the setting to &quot;Allow&quot;</li>
            <li>Reload this page</li>
          </ol>
        </div>
      )}
    </div>
  );
};
