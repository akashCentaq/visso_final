'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/app/providers/ToastProvider';

/**
 * Debug component to test browser notifications
 * Shows permission status and allows testing
 */
export const NotificationDebug: React.FC = () => {
  const { 
    notificationPermission, 
    requestPermission, 
    showToastWithBrowserNotification 
  } = useToast();
  
  const [isClient, setIsClient] = useState(false);
  const [browserPermission, setBrowserPermission] = useState<string>('N/A');

  useEffect(() => {
    setIsClient(true);
    
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setBrowserPermission(Notification.permission);
    }

    console.log('=== NOTIFICATION DEBUG ===');
    console.log('Permission state:', notificationPermission);
    console.log('Window defined:', typeof window !== 'undefined');
    console.log('Notification API:', typeof window !== 'undefined' && 'Notification' in window);
    console.log('Browser permission:', typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'N/A');
  }, [notificationPermission]);

  const handleTest = () => {
    console.log('🧪 Testing notification...');
    console.log('⚠️ IMPORTANT: Check your system notification center!');
    console.log('📍 macOS: Top-right corner (click clock icon)');
    console.log('📍 Windows: Bottom-right corner (system tray)');
    console.log('📍 Make sure Do Not Disturb / Focus mode is OFF');
    
    showToastWithBrowserNotification(
      'Test Notification',
      'Check your system notification center now! (macOS: top-right, Windows: bottom-right)',
      'info',
      {
        requireInteraction: true, // Won't auto-hide
        onClick: () => {
          console.log('Notification clicked!');
          alert('✅ Notification clicked! Browser notifications are working!');
        }
      }
    );
    
    // Show alert to remind user
    setTimeout(() => {
      if (confirm('Did you see the browser notification?\n\n' +
                  'If NO:\n' +
                  '- Check your system notification center\n' +
                  '- macOS: Click clock (top-right)\n' +
                  '- Windows: Click system tray (bottom-right)\n' +
                  '- Make sure Do Not Disturb is OFF\n\n' +
                  'Click OK to open diagnostic page')) {
        window.location.href = '/pages/notification-diagnostic';
      }
    }, 3000);
  };

  const handleRequestPermission = async () => {
    console.log('🧪 Requesting permission...');
    await requestPermission();
  };

  // Don't render on server
  if (!isClient) {
    return null;
  }

  const hasNotificationSupport = typeof window !== 'undefined' && 'Notification' in window;

  return (
    <div className="fixed bottom-4 right-4 p-4 bg-white border-2 border-purple-500 rounded-lg shadow-lg max-w-md z-50">
      <h3 className="font-bold text-purple-900 mb-2">🔔 Notification Debug Panel</h3>
      
      <div className="space-y-2 text-sm mb-4">
        <div className="flex justify-between">
          <span className="font-medium">Permission State:</span>
          <span className={`font-bold ${
            notificationPermission === 'granted' ? 'text-green-600' :
            notificationPermission === 'denied' ? 'text-red-600' :
            'text-yellow-600'
          }`}>
            {notificationPermission}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="font-medium">Browser Support:</span>
          <span className="font-bold">
            {hasNotificationSupport ? '✅ Yes' : '❌ No'}
          </span>
        </div>

        {hasNotificationSupport && (
          <div className="flex justify-between">
            <span className="font-medium">Browser Permission:</span>
            <span className="font-bold">{browserPermission}</span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {notificationPermission === 'default' && (
          <button
            onClick={handleRequestPermission}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
          >
            Request Permission
          </button>
        )}
        
        <button
          onClick={handleTest}
          disabled={notificationPermission !== 'granted'}
          className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          Test Notification
        </button>

        {notificationPermission === 'denied' && (
          <p className="text-xs text-red-600 mt-2">
            Permission denied. Please enable in browser settings.
          </p>
        )}

        {notificationPermission === 'granted' && (
          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-xs">
            <p className="font-medium text-green-900 mb-1">✅ Notifications Enabled!</p>
            <p className="text-green-700">
              <strong>To see browser notifications:</strong>
            </p>
            <ul className="list-disc list-inside text-green-700 mt-1 space-y-1">
              <li>Switch to another tab/window</li>
              <li>Or minimize the browser</li>
              <li>Check system notification center</li>
              <li>Ensure Do Not Disturb is off</li>
            </ul>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-600 mt-3">
        Check browser console for detailed logs
      </p>
    </div>
  );
};
