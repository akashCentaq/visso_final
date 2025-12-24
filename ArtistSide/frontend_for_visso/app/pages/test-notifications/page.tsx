'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/app/providers/ToastProvider';

/**
 * Test page for browser notifications
 * Click the button, switch tabs, and wait for the notification
 */
export default function NotificationTestPage() {
  const { showToastWithBrowserNotification, notificationPermission, requestPermission } = useToast();
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          // Send notification
          showToastWithBrowserNotification(
            'Test Complete!',
            'If you see this notification, browser notifications are working perfectly! 🎉',
            'success',
            {
              onClick: () => {
                console.log('User clicked the notification!');
              }
            }
          );
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown, showToastWithBrowserNotification]);

  const startTest = () => {
    setCountdown(5);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🔔 Browser Notification Test
          </h1>
          <p className="text-gray-600">
            Test browser notifications by switching tabs after clicking the button
          </p>
        </div>

        {/* Permission Status */}
        <div className={`mb-6 p-4 rounded-lg border-2 ${
          notificationPermission === 'granted' 
            ? 'bg-green-50 border-green-300'
            : notificationPermission === 'denied'
            ? 'bg-red-50 border-red-300'
            : 'bg-yellow-50 border-yellow-300'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900">Permission Status</p>
              <p className="text-sm text-gray-600 capitalize">{notificationPermission}</p>
            </div>
            <div className="text-3xl">
              {notificationPermission === 'granted' ? '✅' : 
               notificationPermission === 'denied' ? '❌' : '⚠️'}
            </div>
          </div>
        </div>

        {/* Main Content */}
        {notificationPermission === 'default' && (
          <div className="text-center">
            <button
              onClick={requestPermission}
              className="px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
            >
              Enable Browser Notifications
            </button>
          </div>
        )}

        {notificationPermission === 'granted' && (
          <div className="space-y-6">
            {countdown === null ? (
              <>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h2 className="font-bold text-blue-900 mb-3 text-lg">How to Test:</h2>
                  <ol className="space-y-2 text-blue-800">
                    <li className="flex items-start">
                      <span className="font-bold mr-2">1.</span>
                      <span>Click the "Start Test" button below</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold mr-2">2.</span>
                      <span>Immediately switch to another browser tab or window</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold mr-2">3.</span>
                      <span>Wait 5 seconds for the notification to appear</span>
                    </li>
                    <li className="flex items-start">
                      <span className="font-bold mr-2">4.</span>
                      <span>You should see a browser notification pop up!</span>
                    </li>
                  </ol>
                </div>

                <button
                  onClick={startTest}
                  className="w-full px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-lg font-bold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg transform hover:scale-105"
                >
                  Start 5-Second Test
                </button>
              </>
            ) : (
              <div className="text-center">
                <div className="mb-6">
                  <div className="inline-block p-8 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full">
                    <div className="text-7xl font-bold text-purple-600">
                      {countdown}
                    </div>
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-2">
                  Switch tabs now!
                </p>
                <p className="text-gray-600">
                  Notification will appear in {countdown} second{countdown !== 1 ? 's' : ''}
                </p>
                <button
                  onClick={() => setCountdown(null)}
                  className="mt-4 px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}

        {notificationPermission === 'denied' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="font-bold text-red-900 mb-3">Permission Denied</h2>
            <p className="text-red-700 mb-4">
              Browser notifications are blocked. To enable them:
            </p>
            <ol className="list-decimal list-inside text-red-700 space-y-2">
              <li>Click the lock icon in your browser's address bar</li>
              <li>Find "Notifications" in the permissions list</li>
              <li>Change the setting to "Allow"</li>
              <li>Reload this page</li>
            </ol>
          </div>
        )}

        {/* Additional Info */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3">💡 Tips:</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• Browser notifications appear even when the tab is not active</li>
            <li>• Make sure your system "Do Not Disturb" mode is turned off</li>
            <li>• Some browsers won't show notifications if the tab is in focus</li>
            <li>• Check your system notification center if you miss it</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
